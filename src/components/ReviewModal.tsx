import { useState } from 'react';
import { X, Paperclip } from 'lucide-react';
import { type Task, useAppContext } from '../context/AppContext';

interface ReviewModalProps {
  task: Task;
  onClose: () => void;
}

export const ReviewModal = ({ task, onClose }: ReviewModalProps) => {
  const { updateTask, users } = useAppContext();
  const [notes, setNotes] = useState(task.notes || '');
  const [fileLink, setFileLink] = useState(task.fileLink || '');
  const [reviewerId, setReviewerId] = useState(task.reviewer?.id || users[0].id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const reviewer = users.find(u => u.id === reviewerId);
    updateTask(task.id, {
      status: 'Ready for Review',
      notes,
      fileLink,
      reviewer
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all">
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-xl font-semibold text-gray-800">Submit for Review</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Task</label>
            <div className="p-2 bg-gray-50 rounded border border-gray-200 text-gray-800 text-sm">{task.name}</div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Assign Reviewer</label>
            <select 
              value={reviewerId}
              onChange={(e) => setReviewerId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-monday-primary focus:border-monday-primary outline-none transition-all"
            >
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes / Description</label>
            <textarea 
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What changes did you make?"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-monday-primary focus:border-monday-primary outline-none transition-all resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <Paperclip size={14} /> File Link (Figma, GitHub, etc.)
            </label>
            <input 
              type="url"
              value={fileLink}
              onChange={(e) => setFileLink(e.target.value)}
              placeholder="https://..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-monday-primary focus:border-monday-primary outline-none transition-all"
            />
          </div>

          <div className="pt-2 flex justify-end gap-3">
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
              Submit Work
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
