import React from 'react';

export interface SubMenuItem {
  title: string;
  href: string;
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  /** Permission required to see this item (roles-permissions.md §4). */
  permission?: string | string[];
}

export interface MenuItem {
  title: string;
  href?: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  subItems?: SubMenuItem[];
  /** Permission required to see this item (roles-permissions.md §4). */
  permission?: string | string[];
}

export interface MenuGroup {
  groupLabel?: string;
  items: MenuItem[];
}
