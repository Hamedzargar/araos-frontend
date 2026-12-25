import type { ReactNode } from "react";
import { Image as ImageIcon } from "lucide-react";
import { MediaImage } from "@/components/ui/media-image";

interface BundleIdentityHeaderProps {
  name: string;
  description?: string | null;
  image?: string | null;
  /** Trailing element (e.g. a status/active badge). */
  badge?: ReactNode;
  // sady: اکشن اختیاری کنار نام محصول (مثلاً دکمه «جزییات بیشتر»)
  action?: ReactNode;
}

/**
 * Bundle identity header shared by the sale-pricing and operation bundle
 * detail pages: image placeholder on the right, name + description in the
 * middle, badge on the left.
 */
export function BundleIdentityHeader({
  name,
  description,
  image,
  badge,
  action,
}: BundleIdentityHeaderProps) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-4 sm:flex-row sm:items-center">
      <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
        {image ? (
          <MediaImage
            src={image}
            alt={name}
            fill
            sizes="80px"
            className="object-cover"
          />
        ) : (
          <ImageIcon className="h-7 w-7 text-gray-400" />
        )}
      </div>
      <div className="flex-1 space-y-1">
        <p className="text-lg font-bold text-gray-900">{name}</p>
        <p className="text-sm text-gray-500">{description ?? "—"}</p>
      </div>
      {/* sady: badge و اکشن اختیاری کنار نام محصول */}
      {(badge || action) && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {badge}
          {action}
        </div>
      )}
    </div>
  );
}
