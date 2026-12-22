"use client";

import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, getApiErrorMessage } from "@/lib/utils";
import {
  useAssignDesignFinalBrief,
  useAssignDesignItem,
  useTakeDesignFinalBrief,
  useTakeDesignItem,
} from "../hooks/use-design-projects";
import { DesignAdminSelect } from "./design-admin-select";

interface DesignAssignmentControlProps {
  projectId: number;
  target: "item" | "final_brief";
  itemId?: number;
  assignedAdminId?: number | null;
  assignedAdmin?: { id: number; full_name: string } | null;
  isAssignedToMe?: boolean;
  canTakeTask?: boolean;
  canChangeAdmin?: boolean;
  compact?: boolean;
}

/** Assignment controls for a component row or the final brief. */
export function DesignAssignmentControl({
  projectId,
  target,
  itemId,
  assignedAdminId,
  assignedAdmin,
  isAssignedToMe = false,
  canTakeTask = false,
  canChangeAdmin = false,
  compact = false,
}: DesignAssignmentControlProps) {
  const takeItem = useTakeDesignItem();
  const takeBrief = useTakeDesignFinalBrief();
  const assignItem = useAssignDesignItem();
  const assignBrief = useAssignDesignFinalBrief();

  const isPending =
    takeItem.isPending ||
    takeBrief.isPending ||
    assignItem.isPending ||
    assignBrief.isPending;

  const handleTake = () => {
    const onSuccess = () => toast.success("وظیفه به شما اختصاص یافت");
    const onError = (error: unknown) =>
      toast.error(getApiErrorMessage(error, "برداشتن وظیفه ناموفق بود"));

    if (target === "item" && itemId != null) {
      takeItem.mutate({ projectId, itemId }, { onSuccess, onError });
    } else if (target === "final_brief") {
      takeBrief.mutate(projectId, { onSuccess, onError });
    }
  };

  const handleAssign = (nextAdminId: number | null) => {
    const onSuccess = () => toast.success("مسئول وظیفه تغییر کرد");
    const onError = (error: unknown) =>
      toast.error(getApiErrorMessage(error, "تغییر مسئول ناموفق بود"));

    if (target === "item" && itemId != null) {
      assignItem.mutate(
        { projectId, itemId, assignedAdminId: nextAdminId },
        { onSuccess, onError }
      );
    } else if (target === "final_brief") {
      assignBrief.mutate(
        { projectId, assignedAdminId: nextAdminId },
        { onSuccess, onError }
      );
    }
  };

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2",
        compact && "justify-center"
      )}
    >
      {canChangeAdmin ? (
        <div className="w-44">
          <DesignAdminSelect
            instanceId={`design-assignee-${target}-${itemId ?? "brief"}`}
            value={assignedAdminId ?? null}
            onChange={handleAssign}
            disabled={isPending}
          />
        </div>
      ) : (
        <span className="text-xs text-gray-500">
          {assignedAdmin?.full_name ??
            (assignedAdminId ? `#${assignedAdminId}` : "بدون مسئول")}
        </span>
      )}

      {isAssignedToMe && <Badge tone="green">به من اختصاص یافته</Badge>}

      {canTakeTask && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleTake}
          disabled={isPending}
        >
          {isPending ? "در حال ثبت..." : "برداشتن وظیفه"}
        </Button>
      )}
    </div>
  );
}
