"use client";

import { useState } from "react";
import { Download, Upload } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import {
  canImportLeads,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { formatApiError } from "@/lib/api-error";
import { useLeadTemplateDownload } from "../hooks/use-leads";
import { LeadImportModal } from "./lead-import-modal";

/** Header actions for the marketing leads list: template download + Excel import. */
export function LeadImportActions() {
  const [open, setOpen] = useState(false);
  const download = useLeadTemplateDownload();
  const { data: permissions } = usePermissions();
  const canImport = canImportLeads(permissions);

  if (!canImport) return null;

  const handleDownload = () => {
    download.mutate(undefined, {
      onError: (e) => toast.error(formatApiError(e)),
    });
  };

  return (
    <>
      <Button
        variant="outline"
        onClick={handleDownload}
        disabled={download.isPending}
      >
        <Download className="h-4 w-4" />
        دانلود قالب
      </Button>
      <Button variant="primary" onClick={() => setOpen(true)}>
        <Upload className="h-4 w-4" />
        ورود با اکسل
      </Button>
      <LeadImportModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
