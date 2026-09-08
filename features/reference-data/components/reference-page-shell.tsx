"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { ReferenceForm, ReferenceField, ReferenceOption } from "./reference-form";
import type { ReferenceRow } from "../types";

interface ReferencePageShellProps {
  resourceKey: string;
  title: string;
  description: string;
  fields: ReferenceField[];
  createHref: string;
  editId?: number;
  initialData?: ReferenceRow | null;
  isLoading?: boolean;
  selectOptions?: Record<string, ReferenceOption[]>;
  create: { mutate: (values: unknown, opts: { onSuccess?: () => void; onError?: (e: unknown) => void }) => void; isPending?: boolean };
  update: { mutate: (args: { id: number; payload: unknown }, opts: { onSuccess?: () => void; onError?: (e: unknown) => void }) => void; isPending?: boolean };
}

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    "خطایی رخ داد. دوباره تلاش کنید."
  );
}

export function ReferencePageShell({
  resourceKey,
  title,
  description,
  fields,
  createHref,
  editId,
  initialData,
  isLoading,
  selectOptions,
  create,
  update,
}: ReferencePageShellProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEditMode = typeof editId === "number";

  const afterSaved = () => {
    queryClient.invalidateQueries({ queryKey: [resourceKey] });
    router.push(createHref);
  };

  const handleSubmit = (values: Record<string, unknown>) => {
    if (isEditMode) {
      update.mutate(
        { id: editId!, payload: values },
        {
          onSuccess: () => {
            toast.success("با موفقیت بروزرسانی شد");
            afterSaved();
          },
          onError: (e) => toast.error(getErrorMessage(e)),
        }
      );
    } else {
      create.mutate(values, {
        onSuccess: () => {
          toast.success("با موفقیت ایجاد شد");
          afterSaved();
        },
        onError: (e) => toast.error(getErrorMessage(e)),
      });
    }
  };

  if (isEditMode && isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={isEditMode ? `ویرایش: ${(initialData as ReferenceRow | null)?.name ?? ""}` : title}
        description={description}
      />
      <ReferenceForm
        fields={fields}
        initialData={isEditMode ? (initialData ?? null) : null}
        onSubmit={handleSubmit}
        isLoading={create.isPending || update.isPending}
        selectOptions={selectOptions}
      />
    </div>
  );
}