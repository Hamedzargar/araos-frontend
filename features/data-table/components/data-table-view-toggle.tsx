'use client';

import { Trash2, List, Archive, ArchiveRestore } from 'lucide-react';

interface DataTableViewToggleProps {
  isTrash: boolean;
  onToggle: () => void;
  /** Custom labels/icons for non-trash toggle semantics (e.g. archive). */
  activeLabel?: string;
  inactiveLabel?: string;
  activeIcon?: React.ComponentType<{ className?: string }>;
  inactiveIcon?: React.ComponentType<{ className?: string }>;
  activeClassName?: string;
  inactiveClassName?: string;
}

export function DataTableViewToggle({
  isTrash,
  onToggle,
  activeLabel = 'نمایش لیست اصلی',
  inactiveLabel = 'نمایش زباله‌دان',
  activeIcon: ActiveIcon = List,
  inactiveIcon: InactiveIcon = Trash2,
  activeClassName,
  inactiveClassName,
}: DataTableViewToggleProps) {
  const Icon = isTrash ? ActiveIcon : InactiveIcon;
  const label = isTrash ? activeLabel : inactiveLabel;

  return (
    <button
      onClick={onToggle}
      type="button"
      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
        isTrash
          ? activeClassName ??
            'border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-400'
          : inactiveClassName ??
            'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-gray-300'
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}

export { Archive, ArchiveRestore };