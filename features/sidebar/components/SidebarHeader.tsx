import React from 'react';
import Link from 'next/link';
import { BrandLogoIcon, BrandLogoText } from './icons/SidebarIcons';

interface SidebarHeaderProps {
  isCollapsed: boolean;
}

export const SidebarHeader: React.FC<SidebarHeaderProps> = ({ isCollapsed }) => {
  return (
    <div className="flex items-center justify-between h-16 px-4 border-b border-slate-800">
      <Link href="/dashboard" className="flex items-center gap-3 overflow-hidden">
        <div className="text-acc-600">
          <BrandLogoIcon className="w-8 h-8" />
        </div>
        {!isCollapsed && (
          <div className="text-white">
            <BrandLogoText className="h-6" />
          </div>
        )}
      </Link>
    </div>
  );
};
