'use client';

import React from 'react';
import { MenuGroup } from '../types';
import { SidebarNavItem } from './SidebarNavItem';

interface SidebarNavGroupProps {
  group: MenuGroup;
  isCollapsed: boolean;
  openSubmenus: Record<string, boolean>;
  isActive: (href?: string) => boolean;
  onToggleSubmenu: (title: string) => void;
  onExpandSidebar: () => void;
}

export const SidebarNavGroup: React.FC<SidebarNavGroupProps> = ({
  group,
  isCollapsed,
  openSubmenus,
  isActive,
  onToggleSubmenu,
  onExpandSidebar,
}) => {
  return (
    <div className="space-y-1">
      {group.groupLabel && !isCollapsed && (
        <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          {group.groupLabel}
        </p>
      )}

      {group.items.map((item) => (
        <SidebarNavItem
          key={item.title}
          item={item}
          isCollapsed={isCollapsed}
          isOpen={!!openSubmenus[item.title]}
          isActive={isActive}
          onToggleSubmenu={() => onToggleSubmenu(item.title)}
          onExpandSidebar={onExpandSidebar}
        />
      ))}
    </div>
  );
};
