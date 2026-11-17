'use client';

import React from 'react';
import Link from 'next/link';
import { MenuItem } from '../types';
import { ChevronDownIcon } from './icons/SidebarIcons';

interface SidebarNavItemProps {
  item: MenuItem;
  isCollapsed: boolean;
  isOpen: boolean;
  isActive: (href?: string) => boolean;
  onToggleSubmenu: () => void;
  onExpandSidebar: () => void;
}

export const SidebarNavItem: React.FC<SidebarNavItemProps> = ({
  item,
  isCollapsed,
  isOpen,
  isActive,
  onToggleSubmenu,
  onExpandSidebar,
}) => {
  const Icon = item.icon;
  const hasSubItems = Boolean(item.subItems?.length);

  const isChildActive = item.subItems?.some((sub) => isActive(sub.href));
  const isSelfActive = isActive(item.href);
  const isItemActive = isSelfActive || isChildActive;

  if (hasSubItems) {
    return (
      <div className="space-y-1">
        <button
          onClick={() => {
            if (isCollapsed) onExpandSidebar();
            onToggleSubmenu();
          }}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            isItemActive
              ? 'bg-slate-800 text-indigo-400'
              : 'hover:bg-slate-800/60 text-slate-400 hover:text-slate-200'
          }`}
          title={isCollapsed ? item.title : undefined}
        >
          <div className="flex items-center gap-3">
            <Icon className="w-5 h-5 shrink-0" />
            {!isCollapsed && <span className="truncate">{item.title}</span>}
          </div>
          {!isCollapsed && (
            <ChevronDownIcon
              className={`w-4 h-4 transition-transform duration-200 shrink-0 ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
          )}
        </button>

        {!isCollapsed && isOpen && (
          <div className="pr-4 pl-2 space-y-1">
            {item.subItems?.map((subItem) => {
              const active = isActive(subItem.href);
              return (
                <Link
                  key={`${subItem.href}::${subItem.title}`}
                  href={subItem.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? 'bg-indigo-600/10 text-indigo-400'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  {subItem.icon && (
                    <subItem.icon className="h-4 w-4 shrink-0" />
                  )}
                  <span className="truncate">{subItem.title}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href={item.href || '#'}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
        isSelfActive
          ? 'bg-main-600 text-white shadow-sm'
          : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
      }`}
      title={isCollapsed ? item.title : undefined}
    >
      <Icon className="w-5 h-5 shrink-0" />
      {!isCollapsed && <span className="truncate">{item.title}</span>}
    </Link>
  );
};
