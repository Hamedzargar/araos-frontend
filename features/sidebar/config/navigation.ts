import { MenuGroup } from '../types';
import {
  DashboardIcon,
  ProductsIcon,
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
  ScrollText,
  ClipboardCheck,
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
        title: 'تأمین‌کنندگان',
        icon: UsersIcon,
        subItems: [
          { title: 'فهرست تأمین‌کنندگان', href: '/dashboard/suppliers' },
          { title: 'تنظیمات تأمین‌کنندگان', href: '/dashboard/suppliers/settings' },
        ],
      },
      {
        title: 'درخواست‌های تأیید',
        href: '/dashboard/approval-requests',
        icon: ClipboardCheck,
      },
      {
        title: 'سفارش ها',
        href: '/dashboard/reports',
        icon: ReportsIcon,
      },
    ],
  },
  {
    groupLabel: 'منابع انسانی',
    items: [
      {
        title: 'کاربران و نقش‌ها',
        href: '/dashboard/admins',
        icon: UsersIcon,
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
        title: 'گزارش رویدادها',
        href: '/dashboard/audit-logs',
        icon: ScrollText,
      },
      {
        title: 'تنظیمات کلی',
        href: '/dashboard/settings',
        icon: SettingsIcon,
      },
    ],
  },
];