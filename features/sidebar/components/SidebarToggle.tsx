import React from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from './icons/SidebarIcons';

interface SidebarToggleProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export const SidebarToggle: React.FC<SidebarToggleProps> = ({ isCollapsed, onToggle }) => {
  return (
    <button
      onClick={onToggle}
      className="absolute -left-3 top-20 bg-slate-800 text-slate-300 hover:text-white p-1 rounded-full border border-slate-700 shadow-md transition-colors"
      aria-label="Toggle Sidebar"
    >
      {isCollapsed ? <ChevronLeftIcon className="w-4 h-4" /> : <ChevronRightIcon className="w-4 h-4" />}
    </button>
  );
};
