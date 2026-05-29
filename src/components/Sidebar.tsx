import { Home, LayoutDashboard, Users, Settings } from 'lucide-react';
import clsx from 'clsx';

export const Sidebar = () => {
  return (
    <div className="w-16 md:w-64 h-screen bg-monday-sidebar border-r border-monday-border flex flex-col items-center md:items-start py-4">
      <div className="flex items-center gap-2 px-4 mb-8">
        <div className="w-8 h-8 rounded bg-monday-primary flex items-center justify-center text-white font-bold text-xl">
          M
        </div>
        <span className="font-bold text-xl hidden md:block">monday</span>
      </div>
      
      <nav className="flex-1 w-full flex flex-col gap-2 px-2">
        <NavItem icon={<Home size={20} />} label="Workspace" active />
        <NavItem icon={<LayoutDashboard size={20} />} label="Boards" />
        <NavItem icon={<Users size={20} />} label="Team" />
      </nav>

      <div className="w-full px-2 mt-auto">
        <NavItem icon={<Settings size={20} />} label="Settings" />
      </div>
    </div>
  );
};

const NavItem = ({ icon, label, active }: { icon: React.ReactNode, label: string, active?: boolean }) => {
  return (
    <div className={clsx(
      "flex items-center gap-3 p-2 rounded-md cursor-pointer transition-colors duration-200",
      active ? "bg-monday-bg text-monday-primary" : "text-monday-text hover:bg-gray-100"
    )}>
      <div className="text-current flex-shrink-0">{icon}</div>
      <span className="hidden md:block font-medium">{label}</span>
    </div>
  );
};
