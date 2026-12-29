'use client';

import React, { useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { navigationData, ROUTE_MODULES, ROUTE_PERMISSIONS } from './config/navigation';
import { SidebarHeader } from './components/SidebarHeader';
import { SidebarToggle } from './components/SidebarToggle';
import { SidebarNavGroup } from './components/SidebarNavGroup';
import {
  can,
  canAny,
  canModule,
  getSupplyAccess,
  usePermissions,
} from '@/features/admin-auth/hooks/use-permissions';
import type { MenuItem } from './types';

/** Routes where supply-role permissions take precedence over module gates. */
const SUPPLY_ROLE_ROUTES = new Set([
  '/dashboard/suppliers',
  '/dashboard/inquiries',
  '/dashboard/supply-orders',
  '/dashboard/supplier-accounting',
]);

/** Lead pool routes are permission-gated even without the marketing module. */
const LEAD_POOL_ROUTES = new Set([
  '/dashboard/marketing/pool',
  '/dashboard/marketing/cold-pool',
  '/dashboard/marketing/death-pool',
]);

export function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>({});
  const { data: permissions } = usePermissions();

  const visibleNavigation = useMemo(() => {
    const supplyAccess = getSupplyAccess(permissions);
    const allowed = (href?: string, itemPermission?: string | string[]) => {
      if (!href) return true;
      // While the access payload is loading, keep items visible; the backend
      // still enforces access on every route.
      if (!permissions) return true;
      if (itemPermission) {
        return Array.isArray(itemPermission)
          ? canAny(permissions, itemPermission)
          : can(permissions, itemPermission);
      }
      if (href === '/dashboard/approval-requests') {
        if (can(permissions, 'approvals.view')) return true;
        if (supplyAccess.hasAny) return supplyAccess.isManager;
      } else if (href === '/dashboard/marketing/leads') {
        if (can(permissions, 'marketing.leads.view')) return true;
      } else if (LEAD_POOL_ROUTES.has(href)) {
        if (can(permissions, 'marketing.leads.pools.view')) return true;
      } else if (href === '/dashboard/price-inquiries') {
        // sady: نمایش «استعلام کالا» برای سوپرادمین هم علاوه بر نقش‌های تامین
        return supplyAccess.hasAny || supplyAccess.isSuperAdmin;
      } else if (SUPPLY_ROLE_ROUTES.has(href)) {
        if (supplyAccess.hasAny) return true;
      }
      const moduleKey = ROUTE_MODULES[href];
      if (moduleKey && !canModule(permissions, moduleKey)) return false;
      const permission = ROUTE_PERMISSIONS[href];
      if (permission) {
        const allowedByPermission = Array.isArray(permission)
          ? canAny(permissions, permission)
          : can(permissions, permission);
        if (!allowedByPermission) return false;
      }
      return true;
    };

    return navigationData
      .map((group) => ({
        ...group,
        items: group.items
          .map((item) => {
            if (item.subItems) {
              const subItems = item.subItems.filter((sub) =>
                allowed(sub.href, sub.permission)
              );
              if (subItems.length === 0) return null;
              return { ...item, subItems };
            }
            return allowed(item.href, item.permission) ? item : null;
          })
          .filter((item): item is MenuItem => item != null),
      }))
      .filter((group) => group.items.length > 0);
  }, [permissions]);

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

    // App settings has its own sub-pages (e.g. rejection reasons); keep the
    // parent item active only on the exact settings route.
    if (href === '/dashboard/settings') {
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
        {visibleNavigation.map((group, groupIdx) => (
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
