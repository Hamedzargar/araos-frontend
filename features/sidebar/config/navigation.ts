import { MenuGroup } from '../types';
import {
  DashboardIcon,
  ProductsIcon,
  FolderIcon,
  UsersIcon,
  ReportsIcon,
  SecurityIcon,
  SettingsIcon,
  ReviewsIcon,
} from '../components/icons/SidebarIcons';
import {
  Boxes,
  Wrench,
  Receipt,
  MessageSquare,
} from 'lucide-react';

export const navigationData: MenuGroup[] = [
  {
    groupLabel: 'کلی',
    items: [
      {
        title: 'داشبورد',
        href: '/dashboard',
        icon: DashboardIcon,
      },
      {
        title: 'محصولات',
        icon: ProductsIcon,
        subItems: [
          { title: 'فهرست محصولات', href: '/dashboard/products' },
          { title: 'تنظیمات محصول', href: '/dashboard/products/settings' },
        ],
      },
      {
        title: 'باندل‌ها',
        icon: Boxes,
        subItems: [
          { title: 'فهرست باندل‌ها', href: '/dashboard/bundles' },
          { title: 'تنظیمات باندل', href: '/dashboard/bundles/settings' },
        ],
      },
      {
        title: 'عملیات',
        href: '/dashboard/operations',
        icon: Wrench,
      },
      {
        title: 'هزینه‌های اضافه',
        href: '/dashboard/extra-fees',
        icon: Receipt,
      },
      {
        title: 'استعلام‌ها',
        href: '/dashboard/inquiries',
        icon: MessageSquare,
      },
      {
        title: 'نظرات',
        href: '/dashboard/reviews',
        icon: ReviewsIcon,
      },
    ],
  },
  {
    groupLabel: 'مدیریت',
    items: [
      {
        title: 'پروژه ها',
        icon: FolderIcon,
        subItems: [
          { title: 'All Projects', href: '/dashboard/projects' },
          { title: 'Create Project', href: '/dashboard/projects/new' },
        ],
      },
      {
        title: 'مشتریان',
        icon: UsersIcon,
        subItems: [
          { title: 'User List', href: '/dashboard/users' },
          { title: 'Roles & Permissions', href: '/dashboard/users/roles' },
        ],
      },
      {
        title: 'تأمین‌کنندگان',
        href: '/dashboard/suppliers',
        icon: UsersIcon,
      },
      {
        title: 'سفارش ها',
        href: '/dashboard/reports',
        icon: ReportsIcon,
      },
    ],
  },
  {
    groupLabel: 'تنظیمات',
    items: [
      {
        title: 'امنیت',
        href: '/dashboard/security',
        icon: SecurityIcon,
      },
      {
        title: 'تنظیمات کلی',
        href: '/dashboard/settings',
        icon: SettingsIcon,
      },
    ],
  },
];