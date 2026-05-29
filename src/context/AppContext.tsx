import { useState, createContext, useContext, type ReactNode, useEffect } from 'react';
import { addDays, subDays } from 'date-fns';

export type ReviewStatus = 'Draft' | 'Ready for Review' | 'Under Review' | 'Approved' | 'Changes Required';
export type Priority = 'High' | 'Medium' | 'Low';

export interface User {
  id: string;
  name: string;
  avatar: string;
  role: 'Project Manager' | 'Team Member' | 'Client';
}

export interface Task {
  id: string;
  name: string;
  assignees: User[];
  reviewer?: User;
  status: ReviewStatus;
  priority: Priority;
  startDate: Date;
  endDate: Date;
  notes?: string;
  fileLink?: string;
}

export interface Notification {
  id: string;
  message: string;
  taskId: string;
  isRead: boolean;
  type: 'urgent' | 'info';
}

interface AppContextType {
  tasks: Task[];
  users: User[];
  currentUser: User;
  notifications: Notification[];
  updateTask: (id: string, updates: Partial<Task>) => void;
  addTask: (task: Omit<Task, 'id'>) => void;
  markNotificationRead: (id: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  statusFilter: ReviewStatus | 'All';
  setStatusFilter: (s: ReviewStatus | 'All') => void;
  priorityFilter: Priority | 'All';
  setPriorityFilter: (p: Priority | 'All') => void;
}

const mockUsers: User[] = [
  { id: 'u1', name: 'Alice Smith', role: 'Project Manager', avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026024d' },
  { id: 'u2', name: 'Bob Jones', role: 'Team Member', avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026704d' },
  { id: 'u3', name: 'Charlie Brown', role: 'Team Member', avatar: 'https://i.pravatar.cc/150?u=a04258114e29026702d' },
];

const initialTasks: Task[] = [
  {
    id: 't1',
    name: 'Design Homepage UI',
    assignees: [mockUsers[1]],
    reviewer: mockUsers[0],
    status: 'Ready for Review',
    priority: 'High',
    startDate: subDays(new Date(), 2),
    endDate: addDays(new Date(), 1),
  },
  {
    id: 't2',
    name: 'Implement Authentication',
    assignees: [mockUsers[2]],
    status: 'Draft',
    priority: 'High',
    startDate: new Date(),
    endDate: addDays(new Date(), 4),
  },
  {
    id: 't3',
    name: 'Setup Database Schema',
    assignees: [mockUsers[1], mockUsers[2]],
    status: 'Approved',
    priority: 'Medium',
    startDate: subDays(new Date(), 5),
    endDate: subDays(new Date(), 2),
  }
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | 'All'>('All');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'All'>('All');
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const currentUser = mockUsers[0]; // Assume Alice is logged in

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const addTask = (task: Omit<Task, 'id'>) => {
    const newTask = { ...task, id: Math.random().toString(36).substr(2, 9) };
    setTasks(prev => [...prev, newTask]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  // Derive notifications from tasks approaching deadline
  useEffect(() => {
    const newNotifications: Notification[] = [];
    tasks.forEach(task => {
      if (task.status !== 'Approved' && task.status !== 'Draft') { 
        const daysUntilDue = (task.endDate.getTime() - new Date().getTime()) / (1000 * 3600 * 24);
        if (daysUntilDue <= 2 && daysUntilDue >= 0) {
          newNotifications.push({
            id: `notif-${task.id}`,
            taskId: task.id,
            message: `Task "${task.name}" is due soon!`,
            isRead: false,
            type: 'urgent'
          });
        }
      }
    });

    if (newNotifications.length > 0) {
      setNotifications(prev => {
        const toAdd = newNotifications.filter(nn => !prev.some(pn => pn.taskId === nn.taskId));
        if (toAdd.length === 0) return prev;
        return [...prev, ...toAdd];
      });
    }
  }, [tasks]);
  
  return (
    <AppContext.Provider value={{
      tasks, users: mockUsers, currentUser, notifications,
      updateTask, addTask, markNotificationRead,
      searchQuery, setSearchQuery, statusFilter, setStatusFilter, priorityFilter, setPriorityFilter
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppContext must be used within AppProvider");
  return context;
};

