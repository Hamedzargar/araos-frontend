"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface SettingsTab {
  label: string;
  href: string;
}

interface SettingsTabsProps {
  tabs: SettingsTab[];
  children: React.ReactNode;
}

export function SettingsTabs({ tabs, children }: SettingsTabsProps) {
  const pathname = usePathname();

  return (
    <div className="w-full space-y-6">
      <div className="border-b border-gray-200 dark:border-zinc-800">
        <nav className="-mb-px flex flex-wrap gap-1" aria-label="Tabs">
          {tabs.map((tab) => {
            const active =
              pathname === tab.href || pathname.startsWith(`${tab.href}/`);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`inline-flex items-center rounded-t-lg border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "border-main-600 text-main-600 dark:border-main-400 dark:text-main-400"
                    : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div>{children}</div>
    </div>
  );
}