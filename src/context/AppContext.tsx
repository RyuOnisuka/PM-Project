import { useState, createContext, useContext, type ReactNode, useEffect } from 'react';
import { addDays, subDays } from 'date-fns';

export type ReviewStatus = 'Todo' | 'Inprogress' | 'Done';
export type Priority = 'High' | 'Medium' | 'Low';

export interface User {
  id: string;
  name: string;
  avatar: string;
  role: string;
}

export interface Task {
  id: string;
  name: string;
  assignees: User[];
  status: ReviewStatus;
  priority: Priority;
  startDate: Date;
  endDate: Date;
  notes?: string;
  fileLink?: string;
  projectId?: string;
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
  currentUser: User | null;
  notifications: Notification[];
  updateTask: (id: string, updates: Partial<Task>, assigneeIds?: string[]) => Promise<void>;
  addTask: (task: Omit<Task, 'id' | 'assignees'>, assigneeIds?: string[]) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  markNotificationRead: (id: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  statusFilter: ReviewStatus | 'All';
  setStatusFilter: (s: ReviewStatus | 'All') => void;
  priorityFilter: Priority | 'All';
  setPriorityFilter: (p: Priority | 'All') => void;
  refreshTasks: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | 'All'>('All');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'All'>('All');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  const currentUser = users.length > 0 ? users[0] : null;

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      setUsers(data);
    } catch (e) {
      console.error("Failed to fetch users", e);
    }
  };

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks');
      const data = await res.json();
      // Map string dates to Date objects
      const parsedTasks = data.map((t: any) => ({
        ...t,
        startDate: new Date(t.startDate),
        endDate: new Date(t.endDate)
      }));
      setTasks(parsedTasks);
    } catch (e) {
      console.error("Failed to fetch tasks", e);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchTasks();
  }, []);

  const updateTask = async (id: string, updates: Partial<Task>, assigneeIds?: string[]) => {
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...updates, assignees: assigneeIds })
      });
      if (res.ok) {
        fetchTasks();
      }
    } catch (e) {
      console.error("Failed to update task", e);
    }
  };

  const addTask = async (task: Omit<Task, 'id' | 'assignees'>, assigneeIds?: string[]) => {
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...task, assignees: assigneeIds })
      });
      if (res.ok) {
        fetchTasks();
      }
    } catch (e) {
      console.error("Failed to add task", e);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchTasks();
      }
    } catch (e) {
      console.error("Failed to delete task", e);
    }
  }

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  // Derive notifications from tasks approaching deadline
  useEffect(() => {
    const newNotifications: Notification[] = [];
    tasks.forEach(task => {
      if (task.status !== 'Done') { 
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
      tasks, users, currentUser, notifications,
      updateTask, addTask, deleteTask, markNotificationRead,
      searchQuery, setSearchQuery, statusFilter, setStatusFilter, priorityFilter, setPriorityFilter,
      refreshTasks: fetchTasks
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
