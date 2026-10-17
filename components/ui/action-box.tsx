import { Button } from "@/components/ui/button";

interface ActionBoxProps {
  title: string;
  description?: string;
  actionLabel: string;
  onAction: () => void;
  isPending?: boolean;
}

/** Full-width CTA box: title + description on the start, action button on the end. */
export function ActionBox({
  title,
  description,
  actionLabel,
  onAction,
  isPending = false,
}: ActionBoxProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-semibold text-gray-900">{title}</p>
        {description && (
          <p className="mt-0.5 text-xs text-gray-500">{description}</p>
        )}
      </div>
      <Button
        variant="primary"
        size="sm"
        onClick={onAction}
        disabled={isPending}
      >
        {actionLabel}
      </Button>
    </div>
  );
}
