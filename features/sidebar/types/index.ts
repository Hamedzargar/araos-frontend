import React from 'react';

export interface SubMenuItem {
  title: string;
  href: string;
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

export interface MenuItem {
  title: string;
  href?: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  subItems?: SubMenuItem[];
}

export interface MenuGroup {
  groupLabel?: string;
  items: MenuItem[];
}
