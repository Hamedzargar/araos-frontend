import { Download, Filter } from "lucide-react";
import { ActionIcon } from "@/components/ui/action-icon";

interface CustomerProfileTableActionsProps {
  onDownload?: () => void;
  onFilter?: () => void;
}

export function CustomerProfileTableActions({
  onDownload,
  onFilter,
}: CustomerProfileTableActionsProps) {
  return (
    <div className="flex gap-2">
      <ActionIcon
        icon={Download}
        label="دانلود"
        tone="gray"
        className="h-8 w-8 border border-gray-300 bg-white"
        onClick={onDownload}
        disabled={!onDownload}
      />
      <ActionIcon
        icon={Filter}
        label="فیلتر"
        tone="gray"
        className="h-8 w-8 border border-gray-300 bg-white"
        onClick={onFilter}
        disabled={!onFilter}
      />
    </div>
  );
}
