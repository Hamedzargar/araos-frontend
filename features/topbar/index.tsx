'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAdminAuth } from '@/features/admin-auth/hooks/use-admin-auth';
import { sanitizeEmail } from '@/lib/utils';
import { NotificationBell } from '@/features/notifications/components/notification-bell';
import { DepartmentSwitcher } from '@/features/department/components/department-switcher';
import { AdminSwitcher } from '@/features/admin-auth/components/admin-switcher';
import {
  Search,
  User,
  LogOut,
  ChevronDown,
  Loader2,
} from 'lucide-react';

export function Topbar() {
  const { admin, logout, isLoggingOut } = useAdminAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-800 bg-slate-900 px-6 text-slate-200">
      {/* 1. Search Bar (Placeholder) */}
      <div className="flex items-center w-full max-w-xs md:max-w-sm">
        <div className="relative w-full">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search size={18} />
          </div>
          <input
            type="text"
            placeholder="جستجو..."
            className="w-full rounded-lg border border-slate-800 bg-slate-950/50 py-2 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-500 transition-colors focus:border-indigo-500 focus:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Right Action Items */}
      <div className="flex items-center gap-4">
        {/* Department Scope Switcher */}
        <DepartmentSwitcher />

        {/* Local User Switcher (development only) */}
        <AdminSwitcher />

        {/* 2. Notifications */}
        <NotificationBell />

        {/* Separator */}
        <div className="h-6 w-px bg-slate-800" />

        {/* 3. User Info Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-3 rounded-lg p-1.5 transition-colors hover:bg-slate-800 focus:outline-none"
          >
            {/* Avatar Circle */}
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 font-semibold text-sm">
              {sanitizeEmail(admin?.email) ? sanitizeEmail(admin?.email).charAt(0).toUpperCase() : <User size={18} />}
            </div>

            {/* Email Label — sady: فضای کافی برای نمایش کامل ایمیل */}
            <div className="hidden flex-col text-right md:flex">
              <span
                dir="ltr"
                className="whitespace-nowrap text-sm font-medium text-slate-200"
              >
                {sanitizeEmail(admin?.email) || 'مدیر سیستم'}
              </span>
            </div>

            <ChevronDown
              size={16}
              className={`text-slate-400 transition-transform duration-200 ${
                isDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-lg border border-slate-800 bg-slate-900 p-1 shadow-xl ring-1 ring-black/5 focus:outline-none z-50">
              {/* User Info Header in Dropdown */}
              <div className="px-3 py-2.5 border-b border-slate-800">
                <p className="text-xs text-slate-400">وارد شده به‌عنوان:</p>
                <p className="text-sm font-medium text-white truncate mt-0.5">
                  {sanitizeEmail(admin?.email)}
                </p>
              </div>

              {/* Logout Action */}
              <div className="pt-1">
                <button
                  onClick={() => logout()}
                  disabled={isLoggingOut}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
                >
                  {isLoggingOut ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>در حال خروج...</span>
                    </>
                  ) : (
                    <>
                      <LogOut size={16} />
                      <span>خروج از حساب</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
