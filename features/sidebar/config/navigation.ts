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
  ShoppingCart,
  Wallet,
} from 'lucide-react';

export const navigationData: MenuGroup[] = [
  {
    // groupLabel: 'کلی',
    items: [
      {
        title: 'داشبورد',
        href: '/dashboard',
        icon: DashboardIcon,
      },
    ],
  },
  {
    groupLabel: 'واحد محصول',
    items: [
      {
        title: 'کالای BOM',
        icon: ProductsIcon,
        subItems: [
          { title: 'لیست BOM', href: '/dashboard/products' },
          { title: 'تنظیمات BOM', href: '/dashboard/products/settings' },
        ],
      },
      {
        title: 'محصول آراهنر',
        icon: Boxes,
        subItems: [
          { title: 'کاتالوگ محصولات', href: '/dashboard/bundles' },
          { title: 'تنظیمات محصول', href: '/dashboard/bundles/settings' },
        ],
      },
    ],
  },
  {
    groupLabel: 'واحد عملیات',
    items: [
      {
        title: 'تامین',
        icon: ProductsIcon,
        subItems: [
          { title: 'تامین کنندگان', href: '/dashboard/suppliers' },
          { title: 'استعلام قیمت', href: '/dashboard/inquiries' },
          { title: 'صف استعلام قیمت', href: '/dashboard/price-inquiries' },
          { title: 'قیمت‌گذاری', href: '/dashboard/inquiries' },
          { title: 'خرید کالا', href: '/dashboard/inquiries' },
          { title: 'سفارش‌های تامین', href: '/dashboard/supply-orders' },
          { title: 'تنظیمات تامین', href: '/dashboard/suppliers/settings' },
          { title: 'درخواست‌های تایید', href: '/dashboard/approval-requests' },
        ],
      },
      {
        title: 'انبار',
        icon: ProductsIcon,
        subItems: [
          { title: 'انبارها', href: '/dashboard/warehouses' },
          { title: 'ورود کالا از تامین', href: '/dashboard/warehouses/incoming' },
          { title: 'عملیات انبار', href: '/dashboard/warehouses/operations' },
          { title: 'محصولات مرجوع شده', href: '/dashboard/warehouses/rejects' },
        ],
      },
      {
        title: 'طراحی',
        icon: ProductsIcon,
        subItems: [
          { title: 'عملیات دیزاین', href: '/dashboard/design' },
        ],
      },
      {
        title: 'تولید',
        icon: ProductsIcon,
        subItems: [
          { title: 'ظرفیت شیفت‌ها', href: '/dashboard/production/slots' },
          { title: 'مرکز عملیات تولید', href: '/dashboard/production/operations' },
          { title: 'مانیتورینگ کارگاه', href: '/dashboard/production/monitoring' },
          { title: 'اسمبل و تحویل', href: '/dashboard/production/batches' },
          { title: 'گزارش تکمیل و تحویل', href: '/dashboard/production/finalized' },
          { title: 'تحویل به مشتری', href: '/dashboard/deliveries' },
        ],
      },
      {
        title: 'عملیات‌ها',
        icon: Wrench,
        subItems: [
          { title: 'اطلاعات تکمیلی', href: '/dashboard/operations/bundles' },
        ],
      },
    ],
  },
  {
    groupLabel: 'واحد مارکتینگ',
    items: [
      {
        title: 'مدیریت لیدها',
        href: '/dashboard/marketing/leads',
        icon: ClipboardCheck,
      },
      {
        title: 'کارتابل مارکتینگ',
        href: '/dashboard/marketing/cartable',
        icon: ClipboardCheck,
      },
      {
        title: 'کانال‌های ورودی',
        href: '/dashboard/marketing/input-sources',
        icon: MessageSquare,
      },
      {
        title: 'ارزیابی لیدها',
        href: '/dashboard/marketing/input-requests',
        icon: ScrollText,
      },
      {
        title: 'اسلات‌های شوروم',
        href: '/dashboard/marketing/showroom-slots',
        icon: Boxes,
      },
      {
        title: 'تنظیمات شوروم',
        href: '/dashboard/marketing/showroom-settings',
        icon: Boxes,
      },
      {
        title: 'Pool lead',
        href: '/dashboard/marketing/pool',
        icon: Boxes,
      },
      {
        title: 'Cold pool',
        href: '/dashboard/marketing/cold-pool',
        icon: Boxes,
      },
      {
        title: 'Death pool',
        href: '/dashboard/marketing/death-pool',
        icon: Boxes,
      },
    ],
  },
  {
    groupLabel: 'واحد فروش',
    items: [
      {
        title: 'فروشگاه',
        href: '/shop',
        icon: ShoppingCart,
      },
      {
        title: 'پیش‌فاکتورها/فاکتورها',
        href: '/dashboard/pre-invoices',
        icon: Receipt,
      },
      {
        title: 'سفارش‌ها',
        href: '/dashboard/invoices',
        icon: ClipboardCheck,
      },
      {
        title: 'ملاقات با مشتری',
        href: '/dashboard/sales/meetings',
        icon: UsersIcon,
      },
      {
        title: 'قیمت‌گذاری',
        href: '/dashboard/sale-pricing',
        icon: Receipt,
      },
      {
        title: 'استعلام قیمت دستی',
        href: '/dashboard/sale-pricing/price-inquiries',
        icon: Receipt,
      },
      {
        title: 'تخفیف‌ها',
        href: '/dashboard/sales/coupons',
        icon: Receipt,
      },
      {
        title: 'اعتبارات سفارش',
        href: '/dashboard/sales/credits',
        icon: Receipt,
      },
    ],
  },
  {
    groupLabel: 'واحد مالی',
    items: [
      {
        title: 'تایید مالی',
        href: '/dashboard/finance/pre-invoices',
        icon: Wallet,
      },
      {
        title: 'بودجه تخفیف فروش',
        href: '/dashboard/finance/coupon-budgets',
        icon: Wallet,
      },
      {
        title: 'اعتبارهای سفارش',
        href: '/dashboard/finance/credits',
        icon: Wallet,
      },
      {
        title: 'بدهی‌های مشتریان',
        href: '/dashboard/finance/payments',
        icon: Wallet,
      },
      {
        title: 'درخواست‌های پرداخت تامین',
        href: '/dashboard/finance/supply-order-payment-requests',
        icon: Wallet,
      },
      {
        title: 'دستورهای پرداخت',
        href: '/dashboard/finance/supply-order-payment-orders',
        icon: Wallet,
      },
    ],
  },
  {
    groupLabel: 'واحد CRM',
    items: [
      {
        title: 'همه مشتریان',
        href: '/dashboard/crm/customers',
        icon: UsersIcon,
      },
      {
        title: 'CRM تنظیمات',
        href: '/dashboard/crm/settings',
        icon: ClipboardCheck,
      },
    ],
  },
  {
    groupLabel: 'واحد منابع انسانی',
    
    items: [
      {
        title: 'کاربران و نقش‌ها',
        href: '/dashboard/admins',
        icon: UsersIcon,
      },
      {
        title: 'دپارتمان‌ها',
        href: '/dashboard/admins/departments',
        icon: UsersIcon,
      },
      {
        title: 'تاریخچه دسترسی',
        href: '/dashboard/admins/history',
        icon: UsersIcon,
      },
    ],
  },
  {
    groupLabel: 'تنظیمات',
    items: [
      {
        title: 'گزارش رویدادها',
        href: '/dashboard/audit-logs',
        icon: ScrollText,
      },
    ],
  },
];