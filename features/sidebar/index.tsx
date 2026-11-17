'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { navigationData } from './config/navigation';
import { SidebarHeader } from './components/SidebarHeader';
import { SidebarToggle } from './components/SidebarToggle';
import { SidebarNavGroup } from './components/SidebarNavGroup';

export function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>({});

  const toggleSubmenu = (title: string) => {
    setOpenSubmenus((prev) => {
      const isOpen = Boolean(prev[title]);
      // Accordion behaviour: opening one dropdown closes the others.
      return isOpen ? {} : { [title]: true };
    });
  };

  // Fixed active check logic
  const isActive = (href?: string) => {
    if (!href) return false;
    
    // If the link is the root dashboard page, require an exact match.
    // Otherwise, entering sub-pages like /dashboard/products will also highlight Dashboard.
    if (href === '/dashboard') {
      return pathname === href;
    }
    
    if (pathname === href) return true;
    if (pathname.startsWith(`${href}/`)) {
      // List links (e.g. /dashboard/products, /dashboard/bundles) must not stay
      // active when browsing their nested settings tabs (/dashboard/products/settings/...).
      return !pathname.startsWith(`${href}/settings`);
    }
    return false;
  };

  return (
    <aside
      className={`relative flex flex-col h-screen bg-slate-900 text-slate-300 border-r border-slate-800 transition-all duration-300 ease-in-out z-40 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      <SidebarHeader isCollapsed={isCollapsed} />

      <SidebarToggle
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed(!isCollapsed)}
      />

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 scrollbar-thin scrollbar-thumb-slate-700">
        {navigationData.map((group, groupIdx) => (
          <SidebarNavGroup
            key={groupIdx}
            group={group}
            isCollapsed={isCollapsed}
            openSubmenus={openSubmenus}
            isActive={isActive}
            onToggleSubmenu={toggleSubmenu}
            onExpandSidebar={() => setIsCollapsed(false)}
          />
        ))}
      </div>
    </aside>
  );
}

export * from './types';
