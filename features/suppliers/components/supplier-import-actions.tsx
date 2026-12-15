"use client";

import { useState } from "react";
import { Download, Upload } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { formatApiError } from "@/lib/api-error";
import { useSupplierTemplateDownload } from "../hooks/use-suppliers";
import { SupplierImportModal } from "./supplier-import-modal";

/** Header actions for the suppliers list: template download + Excel import. */
export function SupplierImportActions() {
  const [open, setOpen] = useState(false);
  const download = useSupplierTemplateDownload();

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
      <SupplierImportModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
