import { MenuGroup } from '../types';
import {
  Archive,
  BadgeCheck,
  BadgePercent,
  Banknote,
  Boxes,
  Building2,
  CalendarClock,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  Factory,
  FileBarChart,
  FileSearch,
  FileText,
  Gift,
  HandCoins,
  Inbox,
  Layers,
  LayoutDashboard,
  ListChecks,
  ListTree,
  Monitor,
  Package,
  PackageCheck,
  PackagePlus,
  PackageSearch,
  PackageX,
  PenTool,
  PiggyBank,
  ReceiptText,
  ScrollText,
  Settings2,
  ShieldCheck,
  Store,
  Tags,
  Truck,
  UserCog,
  UserPlus,
  UserSearch,
  Users,
  Warehouse,
  Wrench,
} from 'lucide-react';

export const navigationData: MenuGroup[] = [
  {
    items: [
      {
        title: 'داشبورد',
        href: '/dashboard',
        icon: LayoutDashboard,
      },
    ],
  },
  {
    groupLabel: 'واحد محصول',
    items: [
      {
        title: 'کالاها',
        icon: PackageSearch,
        subItems: [
          {
            title: 'لیست کالاها',
            href: '/dashboard/products',
            icon: ListTree,
          },
          {
            title: 'تنظیمات کالا',
            href: '/dashboard/products/settings',
            icon: Settings2,
          },
        ],
      },
      {
        title: 'محصولات',
        // sady: آیکون Gift برای منوی محصولات
        icon: Gift,
        subItems: [
          {
            title: 'کاتالوگ محصولات',
            href: '/dashboard/bundles',
            icon: Package,
          },
          {
            title: 'تنظیمات محصول',
            href: '/dashboard/bundles/settings',
            icon: Settings2,
          },
        ],
      },
      {
        title: 'ورود اطلاعات',
        href: '/dashboard/products/data-entry',
        icon: ClipboardList,
      },
    ],
  },
  {
    groupLabel: 'واحد عملیات',
    items: [
      {
        title: 'تامین',
        icon: Building2,
        subItems: [
          {
            title: 'تامین کنندگان',
            href: '/dashboard/suppliers',
            icon: Building2,
          },
          {
            title: 'قیمت‌گذاری خرید',
            href: '/dashboard/inquiries',
            icon: FileSearch,
          },
          {
            title: 'استعلام کالا',
            href: '/dashboard/price-inquiries',
            icon: ListChecks,
          },
          {
            title: 'سفارش‌های تامین',
            href: '/dashboard/supply-orders',
            icon: PackageCheck,
          },
          {
            title: 'حساب تامین‌کنندگان',
            href: '/dashboard/supplier-accounting',
            icon: HandCoins,
          },
          {
            title: 'تایید تأمین‌کنندگان',
            href: '/dashboard/approval-requests',
            // sady: برگشت به آیکون قبلی (ShieldCheck)
            icon: ShieldCheck,
          },
          {
            title: 'تنظیمات تامین',
            href: '/dashboard/suppliers/settings',
            icon: Settings2,
          },
        ],
      },
      {
        title: 'انبار',
        icon: Warehouse,
        subItems: [
          {
            title: 'انبارها',
            href: '/dashboard/warehouses',
            icon: Warehouse,
          },
          {
            title: 'ورود کالا از تامین',
            href: '/dashboard/warehouses/incoming',
            icon: PackagePlus,
          },
          {
            title: 'عملیات انبار',
            href: '/dashboard/warehouses/operations',
            icon: Boxes,
          },
        ],
      },
      {
        title: 'طراحی',
        icon: PenTool,
        subItems: [
          {
            title: 'عملیات دیزاین',
            href: '/dashboard/design',
            icon: PenTool,
          },
        ],
      },
      {
        title: 'تولید',
        icon: Factory,
        subItems: [
          {
            title: 'مرکز عملیات تولید',
            href: '/dashboard/production/operations',
            icon: Factory,
          },
          {
            title: 'مانیتورینگ کارگاه',
            href: '/dashboard/production/monitoring',
            icon: Monitor,
          },
          {
            title: 'تحویل کالا از انبار',
            href: '/dashboard/production/batches',
            icon: PackageCheck,
          },
          {
            title: 'ظرفیت شیفت‌ها',
            href: '/dashboard/production/slots',
            icon: CalendarClock,
          },
          {
            title: 'گزارش تکمیل و تحویل',
            href: '/dashboard/production/finalized',
            icon: FileBarChart,
          },
          {
            title: 'تحویل به مشتری',
            href: '/dashboard/deliveries',
            icon: Truck,
          },
        ],
      },
      {
        title: 'عملیات‌ها',
        icon: Wrench,
        subItems: [
          {
            title: 'اطلاعات تکمیلی',
            href: '/dashboard/operations/bundles',
            icon: Wrench,
          },
          {
            title: 'تصمیم‌های عملیات',
            href: '/dashboard/operations/decisions',
            icon: ListChecks,
          },
        ],
      },
    ],
  },
  {
    groupLabel: 'واحد فروش',
    items: [
      {
        title: 'فروش',
        icon: Store,
        subItems: [
          {
            title: 'کارتابل فروش',
            href: '/dashboard/sales/meetings',
            icon: CalendarDays,
          },
          {
            title: 'سفارش‌ها',
            href: '/dashboard/invoices',
            icon: ClipboardList,
          },
          {
            title: 'پیش‌فاکتورها/فاکتورها',
            href: '/dashboard/pre-invoices',
            icon: ReceiptText,
          },
          {
            title: 'فروشگاه',
            href: '/shop',
            icon: Store,
          },
          {
            // sady: مدیر فروش کولدهای آمده از Funnel 3 را در همان Cold pool می‌بیند
            title: 'استخر سرد',
            href: '/dashboard/marketing/cold-pool',
            icon: Archive,
            permission: 'sales.leads.super-negotiator',
          },
        ],
      },
      {
        title: 'قیمت‌گذاری و تخفیف',
        icon: Tags,
        subItems: [
          {
            title: 'قیمت‌گذاری فروش',
            href: '/dashboard/sale-pricing',
            icon: Tags,
          },
          {
            title: 'تخفیف‌ها',
            href: '/dashboard/sales/coupons',
            icon: BadgePercent,
          },
          {
            title: 'اعتبارات سفارش',
            href: '/dashboard/sales/credits',
            icon: CreditCard,
          },
        ],
      },
    ],
  },
  {
    groupLabel: 'واحد مارکتینگ',
    items: [
      {
        title: 'لیدها',
        icon: UserPlus,
        subItems: [
          {
            title: 'مدیریت لیدها',
            href: '/dashboard/marketing/leads',
            // sady: آیکون مناسب‌تر برای مدیریت لیدها
            icon: UserSearch,
            permission: [
              'marketing.leads.view',
              'marketing.leads.pools.view',
              'marketing.leads.prospector',
              'marketing.leads.prospector-head',
              'marketing.leads.prospector-manager',
            ],
          },
          {
            title: 'کارتابل مارکتینگ',
            href: '/dashboard/marketing/cartable',
            icon: Inbox,
          },
          {
            title: 'ارزیابی لید و مشتری',
            href: '/dashboard/marketing/input-requests',
            icon: ClipboardCheck,
          },
          {
            title: 'استخر لید',
            href: '/dashboard/marketing/pool',
            icon: Layers,
          },
          {
            title: 'استخر سرد',
            href: '/dashboard/marketing/cold-pool',
            icon: Archive,
            permission: [
              'marketing.leads.pools.view',
              'marketing.leads.view',
            ],
          },
          {
            title: 'استخر خاموش',
            href: '/dashboard/marketing/death-pool',
            icon: Archive,
            permission: [
              'marketing.leads.death-pool.view',
              'marketing.leads.death-pool.manage',
            ],
          },
        ],
      },
      {
        title: 'تنظیمات مارکتینگ',
        href: '/dashboard/marketing/settings',
        icon: Settings2,
      },
      {
        title: 'شوروم',
        icon: CalendarClock,
        subItems: [
          {
            title: 'اسلات‌های شوروم',
            href: '/dashboard/marketing/showroom-slots',
            icon: CalendarClock,
          },
          {
            title: 'تنظیمات شوروم',
            href: '/dashboard/marketing/showroom-settings',
            icon: Settings2,
          },
        ],
      },
    ],
  },
  {
    groupLabel: 'واحد CRM',
    items: [
      {
        title: 'CRM',
        icon: Users,
        subItems: [
          {
            title: 'همه مشتریان',
            href: '/dashboard/crm/customers',
            icon: Users,
          },
          {
            title: 'کارتابل لیدهای CRM',
            href: '/dashboard/crm/leads',
            icon: ClipboardList,
          },
          {
            title: 'استخر سرد CRM',
            href: '/dashboard/crm/cold-pool',
            icon: Archive,
            permission: [
              'crm.leads.pools.view',
              'crm.leads.pools.manage',
            ],
          },
          {
            title: 'مرکز کنترل لیدها',
            href: '/dashboard/marketing/leads',
            icon: UserPlus,
            permission: [
              'crm.leads.cartable.view',
              'crm.leads.cartable.manage',
              'crm.leads.cartable.manage.own',
            ],
          },
          {
            title: 'لیست مدیر CRM',
            href: '/dashboard/crm/happy-calls/manager',
            icon: ClipboardCheck,
          },
          {
            title: 'ارزیابی سفارش‌ها',
            href: '/dashboard/deliveries/qualifications',
            icon: ClipboardCheck,
          },
          {
            title: 'CRM تنظیمات',
            href: '/dashboard/crm/settings',
            icon: Settings2,
          },
        ],
      },
    ],
  },
  {
    groupLabel: 'واحد مالی',
    items: [
      {
        title: 'تایید و اعتبارات',
        icon: BadgeCheck,
        subItems: [
          {
            title: 'تایید مالی',
            href: '/dashboard/finance/pre-invoices',
            icon: BadgeCheck,
          },
          {
            title: 'درخواست‌های لغو',
            href: '/dashboard/finance/cancellation-requests',
            icon: PackageX,
          },
          {
            title: 'اعتبارهای سفارش',
            href: '/dashboard/finance/credits',
            icon: CreditCard,
          },
          {
            title: 'بدهی‌های مشتریان',
            href: '/dashboard/finance/payments',
            icon: HandCoins,
          },
        ],
      },
      {
        title: 'تخفیف و بودجه',
        icon: PiggyBank,
        subItems: [
          {
            title: 'بودجه تخفیف فروش',
            href: '/dashboard/finance/coupon-budgets',
            icon: PiggyBank,
          },
        ],
      },
      {
        title: 'پرداخت تامین',
        icon: Banknote,
        subItems: [
          {
            title: 'درخواست‌های پرداخت تامین',
            href: '/dashboard/finance/supply-order-payment-requests',
            icon: FileText,
          },
          {
            title: 'دستورهای پرداخت',
            href: '/dashboard/finance/supply-order-payment-orders',
            icon: Banknote,
          },
        ],
      },
    ],
  },
  {
    groupLabel: 'واحد منابع انسانی',
    items: [
      {
        title: 'منابع انسانی',
        icon: UserCog,
        subItems: [
          {
            title: 'کاربران و نقش‌ها',
            href: '/dashboard/admins',
            icon: UserCog,
          },
          {
            title: 'نقش‌ها و مجوزها',
            href: '/dashboard/admins/roles',
            icon: ShieldCheck,
          },
        ],
      },
    ],
  },
  {
    groupLabel: 'تنظیمات',
    items: [
      {
        title: 'تنظیمات برنامه',
        href: '/dashboard/settings',
        icon: Settings2,
      },
      {
        title: 'گزارش رویدادها',
        href: '/dashboard/audit-logs',
        icon: ScrollText,
      },
    ],
  },
];

/**
 * Pool views hidden from the sidebar for every role, regardless of permissions.
 * Direct routes/API remain unchanged; this only hides their navigation entries.
 */
export const HIDDEN_SIDEBAR_ROUTES = [
  '/dashboard/marketing/pool',
  '/dashboard/marketing/cold-pool',
  '/dashboard/marketing/death-pool',
  '/dashboard/crm/cold-pool',
];

/** Module required per route (roles-permissions.md §7). */
export const ROUTE_MODULES: Record<string, string> = {
  '/dashboard/products': 'products',
  '/dashboard/products/settings': 'products',
  '/dashboard/products/data-entry': 'products',
  '/dashboard/bundles': 'bundles',
  '/dashboard/bundles/settings': 'bundles',
  '/dashboard/suppliers': 'suppliers',
  '/dashboard/inquiries': 'inquiries',
  '/dashboard/price-inquiries': 'price-inquiries',
  '/dashboard/supply-orders': 'production',
  '/dashboard/supplier-accounting': 'supplier-accounting',
  '/dashboard/suppliers/settings': 'suppliers',
  '/dashboard/approval-requests': 'approvals',
  '/dashboard/warehouses': 'production',
  '/dashboard/warehouses/incoming': 'production',
  '/dashboard/warehouses/operations': 'production',
  '/dashboard/design': 'design',
  '/dashboard/production/slots': 'production',
  '/dashboard/production/operations': 'production',
  '/dashboard/production/monitoring': 'production',
  '/dashboard/production/batches': 'production',
  '/dashboard/production/finalized': 'production',
  '/dashboard/deliveries': 'production',
  '/dashboard/operations/bundles': 'production',
  '/dashboard/operations/decisions': 'production',
  '/dashboard/marketing/leads': 'marketing',
  '/dashboard/marketing/cartable': 'marketing',
  '/dashboard/marketing/input-requests': 'marketing',
  '/dashboard/marketing/pool': 'marketing',
  '/dashboard/marketing/cold-pool': 'marketing',
  '/dashboard/marketing/death-pool': 'marketing',
  '/dashboard/marketing/lead-categories': 'marketing',
  '/dashboard/marketing/lead-options': 'marketing',
  '/dashboard/marketing/input-sources': 'marketing',
  '/dashboard/marketing/settings': 'marketing',
  '/dashboard/marketing/showroom-slots': 'marketing',
  '/dashboard/marketing/showroom-settings': 'marketing',
  '/dashboard/pre-invoices': 'sales',
  '/dashboard/invoices': 'sales',
  '/dashboard/sales/meetings': 'sales',
  '/dashboard/sale-pricing': 'sale-pricing',
  '/dashboard/sale-pricing/price-inquiries': 'price-inquiries',
  '/dashboard/sales/coupons': 'sales',
  '/dashboard/sales/credits': 'sales',
  '/dashboard/finance/pre-invoices': 'finance',
  '/dashboard/finance/cancellation-requests': 'finance',
  '/dashboard/finance/credits': 'finance',
  '/dashboard/finance/payments': 'finance',
  '/dashboard/finance/coupon-budgets': 'finance',
  '/dashboard/finance/supply-order-payment-requests': 'finance',
  '/dashboard/finance/supply-order-payment-orders': 'finance',
  '/dashboard/crm/customers': 'crm',
  '/dashboard/crm/leads': 'crm',
  '/dashboard/crm/cold-pool': 'crm',
  '/dashboard/crm/happy-calls/my': 'crm',
  '/dashboard/crm/happy-calls/manager': 'crm',
  '/dashboard/deliveries/qualifications': 'crm',
  '/dashboard/crm/settings': 'crm',
  '/dashboard/sales/leads': 'sales',
  '/dashboard/sales/customer-info': 'sales',
  '/dashboard/sales/scheduling': 'sales',
  '/dashboard/admins': 'admins',
  '/dashboard/admins/departments': 'admins',
  '/dashboard/admins/history': 'admins',
  '/dashboard/admins/roles': 'admins',
  '/dashboard/notifications/settings': 'notifications',
  '/dashboard/settings': 'settings',
  '/dashboard/settings/rejection-reasons': 'settings',
  '/dashboard/audit-logs': 'settings',
};

/** Permission required per route (special cases where a module gate is not enough). */
export const ROUTE_PERMISSIONS: Record<string, string | string[]> = {
  '/shop': ['sales.shop.view', 'sales.shop.manage'],
  '/dashboard/pre-invoices': ['sales.pre-invoices.view', 'sales.pre-invoices.manage'],
  '/dashboard/invoices': ['sales.invoices.view', 'sales.invoices.manage'],
  '/dashboard/sales/meetings': [
    'sales.leads.negotiate',
    'sales.leads.super-negotiator',
  ],
  '/dashboard/sale-pricing': ['sale-pricing.view', 'sale-pricing.manage'],
  '/dashboard/sale-pricing/price-inquiries': [
    'sales.price-inquiries.view',
    'sales.price-inquiries.manage',
  ],
  '/dashboard/sales/coupons': ['sales.coupons.view', 'sales.coupons.manage'],
  '/dashboard/sales/credits': ['sales.credits.view', 'sales.credits.manage'],
  '/dashboard/products': ['products.view', 'products.manage'],
  '/dashboard/products/data-entry': 'data-entry-requests.view',
  '/dashboard/products/settings': 'products.settings.view',
  '/dashboard/bundles': ['bundles.view', 'bundles.manage'],
  '/dashboard/bundles/settings': 'bundles.settings.view',
  '/dashboard/suppliers/settings': 'supply.settings.view',
  '/dashboard/approval-requests': 'approvals.view',
  '/dashboard/warehouses': ['warehouses.view', 'warehouses.manage'],
  '/dashboard/warehouses/incoming': ['warehouses.view', 'warehouses.manage'],
  '/dashboard/warehouses/operations': ['warehouses.view', 'warehouses.manage'],
  '/dashboard/design': ['design-projects.view', 'design-projects.manage'],
  '/dashboard/operations/bundles': 'operation-bundles.view',
  '/dashboard/operations/decisions': 'operation-decisions.view',
  '/dashboard/marketing/leads': [
    'marketing.leads.view',
    'marketing.leads.pools.view',
    'marketing.leads.prospector',
    'marketing.leads.prospector-head',
    'marketing.leads.prospector-manager',
    'crm.leads.cartable.view',
    'crm.leads.cartable.manage',
    'crm.leads.cartable.manage.own',
  ],
  '/dashboard/sales/leads': [
    'sales.leads.negotiate',
    'sales.leads.super-negotiator',
  ],
  '/dashboard/sales/customer-info': [
    'sales.leads.negotiate',
    'sales.leads.super-negotiator',
  ],
  '/dashboard/sales/scheduling': [
    'sales.leads.negotiate',
    'sales.leads.super-negotiator',
  ],
  '/dashboard/crm/happy-calls/my': 'crm.happy-calls.view',
  '/dashboard/marketing/cartable': [
    'marketing.leads.view',
    'marketing.leads.prospector',
    'marketing.leads.prospector-head',
    'marketing.leads.prospector-manager',
  ],
  '/dashboard/marketing/pool': ['marketing.leads.pools.view', 'marketing.leads.view'],
  '/dashboard/marketing/cold-pool': [
    'marketing.leads.pools.view',
    'marketing.leads.view',
    'sales.leads.super-negotiator',
  ],
  '/dashboard/marketing/death-pool': [
    'marketing.leads.death-pool.view',
    'marketing.leads.death-pool.manage',
  ],
  '/dashboard/marketing/input-sources': 'marketing.settings.view',
  '/dashboard/marketing/lead-categories': 'marketing.settings.view',
  '/dashboard/marketing/lead-options': 'marketing.settings.view',
  '/dashboard/marketing/settings': 'marketing.settings.view',
  '/dashboard/marketing/showroom-settings': 'marketing.showroom.view',
  '/dashboard/marketing/showroom-slots': 'marketing.showroom-slots.view',
  '/dashboard/crm/leads': [
    'crm.leads.cartable.view',
    'crm.leads.cartable.manage',
    'crm.leads.cartable.manage.own',
  ],
  '/dashboard/crm/cold-pool': [
    'crm.leads.pools.view',
    'crm.leads.pools.manage',
  ],
  '/dashboard/crm/customers': [
    'crm.customers.view',
    'crm.customers.manage',
    'crm.leads.manage',
  ],
  '/dashboard/crm/happy-calls/manager': ['crm.happy-calls.manage'],
  '/dashboard/crm/settings': ['crm.settings.view', 'crm.settings.manage'],
  '/dashboard/admins/roles': ['admins.roles.view', 'admins.roles.assign'],
  '/dashboard/notifications/settings': 'notifications.view',
  '/dashboard/marketing/input-requests': [
    'marketing.input-requests.view',
    'marketing.input-requests.manage',
  ],
  '/dashboard/production/batches': [
    'production.batches.view',
    'production.batches.manage',
  ],
  '/dashboard/production/monitoring': [
    'production.monitoring.view',
    'production.operations.view',
  ],
  '/dashboard/production/finalized': [
    'production.finalized-batches.view',
    'production.finalized-batches.manage',
  ],
  '/dashboard/production/operations': [
    'production.operations.view',
    'production.operations.manage',
  ],
  '/dashboard/production/slots': [
    'production.slots.view',
    'production.slots.manage',
  ],
  '/dashboard/supply-orders': [
    'supply.officer',
    'supply.printed-officer',
    'supply.manager',
    'supply.printed-manager',
  ],
  '/dashboard/deliveries': [
    'production.deliveries.view',
    'production.deliveries.manage',
  ],
  '/dashboard/deliveries/qualifications': [
    'production.deliveries.view',
    'production.deliveries.manage',
    'crm.happy-calls.evaluate',
  ],
  '/dashboard/finance/pre-invoices': [
    'finance.pre-invoices.view',
    'finance.pre-invoices.manage',
  ],
  '/dashboard/finance/cancellation-requests': [
    'finance.cancellation-requests.view',
    'finance.cancellation-requests.manage',
  ],
  '/dashboard/finance/credits': [
    'finance.credits.view',
    'finance.credits.manage',
  ],
  '/dashboard/finance/payments': [
    'finance.customer-debts.view',
    'finance.customer-debts.manage',
  ],
  '/dashboard/finance/coupon-budgets': [
    'finance.coupon-budgets.view',
    'finance.coupon-budgets.manage',
  ],
  '/dashboard/finance/supply-order-payment-requests': [
    'finance.supply-order-payment-requests.view',
    'finance.supply-order-payment-requests.manage',
  ],
  '/dashboard/finance/supply-order-payment-orders': [
    'finance.supply-order-payment-orders.view',
    'finance.supply-order-payment-orders.manage',
    'finance.supply-order-payment-orders.pay',
  ],
};
