import { useState } from 'react';
import { format, differenceInDays, addDays, startOfWeek } from 'date-fns';
import clsx from 'clsx';
import { type Task, type ReviewStatus, useAppContext } from '../context/AppContext';
import { ReviewModal } from './ReviewModal';
import { AlertCircle } from 'lucide-react';

const STATUS_COLORS: Record<ReviewStatus, string> = {
  'Draft': 'bg-gray-400',
  'Ready for Review': 'bg-blue-500',
  'Under Review': 'bg-yellow-500',
  'Approved': 'bg-green-500',
  'Changes Required': 'bg-red-500'
};

export const GanttBoard = () => {
  const { tasks, searchQuery } = useAppContext();
  
  // Filter tasks based on search
  const filteredTasks = tasks.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Setup Timeline (Next 14 days starting from this week's start)
  const startDate = startOfWeek(new Date(), { weekStartsOn: 1 });
  const timelineDays = Array.from({ length: 14 }).map((_, i) => addDays(startDate, i));

  return (
    <div className="flex-1 overflow-auto bg-gray-50 p-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="flex border-b border-gray-200 bg-gray-50/50">
          <div className="w-[400px] flex-shrink-0 p-3 font-semibold text-gray-700 text-sm border-r border-gray-200 flex items-center">
            Task Name
          </div>
          <div className="flex-1 flex overflow-hidden">
            {timelineDays.map(day => (
              <div key={day.toISOString()} className="flex-1 min-w-[60px] text-center border-r border-gray-100 py-2">
                <div className="text-xs text-gray-500 font-medium uppercase">{format(day, 'EEE')}</div>
                <div className={clsx(
                  "text-sm font-semibold mt-1",
                  format(day, 'd') === format(new Date(), 'd') ? "text-monday-primary bg-blue-50 rounded-full w-7 h-7 mx-auto flex items-center justify-center" : "text-gray-700"
                )}>
                  {format(day, 'd')}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="divide-y divide-gray-100">
          {filteredTasks.map(task => (
            <TaskRow key={task.id} task={task} timelineStart={startDate} totalDays={14} />
          ))}
          {filteredTasks.length === 0 && (
            <div className="p-8 text-center text-gray-500">No tasks found matching your filters.</div>
          )}
        </div>
      </div>
    </div>
  );
};

const TaskRow = ({ task, timelineStart, totalDays }: { task: Task, timelineStart: Date, totalDays: number }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Calculate timeline bar position
  const startOffset = Math.max(0, differenceInDays(task.startDate, timelineStart));
  const duration = differenceInDays(task.endDate, task.startDate) + 1;
  const barLeft = `${(startOffset / totalDays) * 100}%`;
  const barWidth = `${Math.min(duration, totalDays - startOffset) / totalDays * 100}%`;

  // Urgent Alert Logic
  const daysUntilDue = differenceInDays(task.endDate, new Date());
  const isUrgent = daysUntilDue >= 0 && daysUntilDue <= 2 && task.status !== 'Approved' && task.status !== 'Draft';

  return (
    <>
      <div className="flex group hover:bg-gray-50 transition-colors">
        {/* Task Info Column */}
        <div className="w-[400px] flex-shrink-0 p-3 border-r border-gray-200 flex items-center justify-between gap-3 relative">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className={clsx("w-1.5 h-10 rounded-full", STATUS_COLORS[task.status])}></div>
            <div className="truncate">
              <div className="text-sm font-medium text-gray-800 flex items-center gap-2">
                {task.name}
                {isUrgent && <AlertCircle size={14} className="text-red-500 animate-pulse" />}
              </div>
              <div className="text-xs text-gray-500 mt-0.5">{task.status}</div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="flex -space-x-1">
              {task.assignees.map(u => (
                <img key={u.id} src={u.avatar} title={u.name} className="w-6 h-6 rounded-full border border-white" />
              ))}
            </div>
            {task.status !== 'Approved' && (
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-monday-primary hover:bg-blue-600 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
              >
                Submit
              </button>
            )}
          </div>
        </div>

        {/* Timeline Column */}
        <div className="flex-1 relative min-h-[50px] bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iMTAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTYwIDB2MTBIOHoiIGZpbGw9IiNlN2U3ZTciIGZpbGwtcnVsZT0iZXZlbm9kZCIgZmlsbC1vcGFjaXR5PSIuMiIvPjwvc3ZnPg==')]">
          {startOffset < totalDays && (
             <div 
               className={clsx(
                 "absolute top-1/2 -translate-y-1/2 h-7 rounded-full shadow-sm flex items-center px-3 cursor-pointer transition-transform hover:scale-[1.02]",
                 STATUS_COLORS[task.status]
               )}
               style={{ left: barLeft, width: barWidth }}
               title={`${format(task.startDate, 'MMM d')} - ${format(task.endDate, 'MMM d')}`}
             >
               <span className="text-white text-xs font-medium truncate">
                  {task.status === 'Draft' ? 'Draft' : task.status}
               </span>
             </div>
          )}
        </div>
      </div>

      {isModalOpen && <ReviewModal task={task} onClose={() => setIsModalOpen(false)} />}
    </>
  );
};
