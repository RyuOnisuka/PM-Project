import { useState } from 'react';
import { X, Trash2 } from 'lucide-react';
import { type Task, type Priority, type ReviewStatus, useAppContext } from '../context/AppContext';

interface TaskModalProps {
  task?: Task;
  onClose: () => void;
}

export const TaskModal = ({ task, onClose }: TaskModalProps) => {
  const { addTask, updateTask, deleteTask, users } = useAppContext();
  
  const [name, setName] = useState(task?.name || '');
  const [status, setStatus] = useState<ReviewStatus>(task?.status || 'Todo');
  const [priority, setPriority] = useState<Priority>(task?.priority || 'Medium');
  // Handle Dates carefully for inputs
  const [startDate, setStartDate] = useState(task?.startDate ? new Date(task.startDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(task?.endDate ? new Date(task.endDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);
  
  // Multiple assignees mapping
  const [assigneeIds, setAssigneeIds] = useState<string[]>(task?.assignees?.map(a => a.id) || []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (task) {
      await updateTask(task.id, {
        name, status, priority, startDate: new Date(startDate), endDate: new Date(endDate)
      }, assigneeIds);
    } else {
      await addTask({
        name, status, priority, startDate: new Date(startDate), endDate: new Date(endDate)
      }, assigneeIds);
    }
    onClose();
  };

  const handleToggleAssignee = (userId: string) => {
    setAssigneeIds(prev => 
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const handleDelete = async () => {
    if (task && window.confirm('Are you sure you want to delete this task?')) {
      await deleteTask(task.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all">
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-xl font-semibold text-gray-800">{task ? 'Edit Task' : 'New Task'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Task Name</label>
            <input 
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Design UI"
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-monday-primary focus:border-monday-primary outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select 
                value={status}
                onChange={(e) => setStatus(e.target.value as ReviewStatus)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-monday-primary focus:border-monday-primary outline-none transition-all"
              >
                <option value="Todo">Todo</option>
                <option value="Inprogress">Inprogress</option>
                <option value="Done">Done</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select 
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-monday-primary focus:border-monday-primary outline-none transition-all"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input 
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-monday-primary focus:border-monday-primary outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input 
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-monday-primary focus:border-monday-primary outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Assignees</label>
            <div className="flex flex-wrap gap-2 border border-gray-300 rounded-lg p-2 min-h-[42px]">
              {users.map(u => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleToggleAssignee(u.id)}
                  className={`flex items-center gap-2 px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                    assigneeIds.includes(u.id) ? 'bg-monday-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <img src={u.avatar} alt={u.name} className="w-4 h-4 rounded-full" />
                  {u.name}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 flex justify-between items-center border-t border-gray-100 mt-6">
            {task ? (
              <button 
                type="button"
                onClick={handleDelete}
                className="flex items-center gap-1 text-sm font-medium text-red-500 hover:text-red-700 transition-colors"
              >
                <Trash2 size={16} /> Delete Task
              </button>
            ) : <div/>}
            <div className="flex gap-3">
              <button 
                type="button" 
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-6 py-2 bg-monday-primary hover:bg-blue-600 text-white text-sm font-medium rounded-lg shadow-sm transition-all active:scale-95"
              >
                {task ? 'Save Changes' : 'Create Task'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
