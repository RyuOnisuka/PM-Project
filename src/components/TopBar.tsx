import { Bell, Search, Plus } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useState } from 'react';

export const TopBar = () => {
  const { searchQuery, setSearchQuery, notifications, users, currentUser } = useAppContext();
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="h-16 border-b border-monday-border bg-white flex items-center justify-between px-6 shadow-sm">
      <div className="flex items-center gap-6">
        <h1 className="text-2xl font-bold text-monday-text">Project Alpha</h1>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search tasks..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-monday-primary w-64 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="flex items-center gap-2 bg-monday-primary hover:bg-blue-600 text-white px-4 py-1.5 rounded-full text-sm font-medium transition-colors">
          <Plus size={18} />
          <span>Add Item</span>
        </button>

        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 text-gray-500 hover:bg-gray-100 rounded-full relative transition-colors"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse border-2 border-white"></span>
            )}
          </button>
          
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 shadow-lg rounded-lg overflow-hidden z-50">
              <div className="p-3 border-b border-gray-100 font-medium">Notifications</div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 text-sm">No new notifications</div>
                ) : (
                  notifications.map(notif => (
                    <div key={notif.id} className="p-3 border-b border-gray-50 text-sm flex gap-3 hover:bg-gray-50">
                      {notif.type === 'urgent' && <div className="w-2 h-2 mt-1.5 rounded-full bg-red-500 flex-shrink-0"></div>}
                      <span className={notif.isRead ? 'text-gray-500' : 'text-gray-800 font-medium'}>
                        {notif.message}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex -space-x-2">
          {users.map(u => (
            <img 
              key={u.id}
              src={u.avatar} 
              title={u.name}
              alt={u.name}
              className={`w-8 h-8 rounded-full border-2 border-white ${currentUser && u.id === currentUser.id ? 'ring-2 ring-monday-primary ring-offset-1' : ''}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
