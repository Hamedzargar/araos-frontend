"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { ActionIcon } from "@/components/ui/action-icon";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Toggle } from "@/components/ui/toggle";
import {
  hasPermission,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useCrmSettingsMutations,
  useQualificationQuestions,
} from "../hooks/use-crm-settings";
import type { QualificationQuestion } from "../types";
import { QualificationQuestionForm } from "./qualification-question-form";

export function QualificationQuestionsTab() {
  const { data, isLoading } = useQualificationQuestions();
  const { updateQuestion, deleteQuestion } = useCrmSettingsMutations();
  const { data: permissions } = usePermissions();
  const canManage = hasPermission(permissions, "crm.settings.manage");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<QualificationQuestion | null>(null);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (question: QualificationQuestion) => {
    setEditing(question);
    setModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("آیا از حذف این پرسش اطمینان دارید؟")) {
      deleteQuestion.mutate(id, {
        onSuccess: () => toast.success("پرسش حذف شد"),
        onError: () => toast.error("خطا در حذف پرسش"),
      });
    }
  };

  const questions = data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        {canManage && (
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            پرسش جدید
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : questions.length === 0 ? (
        <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
          پرسشی ثبت نشده است.
        </p>
      ) : (
        <div className="space-y-3">
          {questions.map((question) => (
            <div
              key={question.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-gray-200 p-4"
            >
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  {question.question}
                </p>
                {question.description && (
                  <p className="mt-0.5 text-xs text-gray-500">
                    {question.description}
                  </p>
                )}
              </div>

              <Toggle
                checked={question.is_active}
                disabled={!canManage}
                onChange={(checked) =>
                  updateQuestion.mutate(
                    {
                      id: question.id,
                      payload: {
                        question: question.question,
                        description: question.description ?? "",
                        is_active: checked,
                      },
                    },
                    {
                      onSuccess: () => toast.success("وضعیت ذخیره شد"),
                      onError: () => toast.error("خطا در ذخیره وضعیت"),
                    }
                  )
                }
                label={question.is_active ? "فعال" : "غیرفعال"}
              />

              {canManage && (
                <div className="flex items-center gap-1">
                  <ActionIcon
                    icon={Pencil}
                    label="ویرایش"
                    tone="blue"
                    onClick={() => openEdit(question)}
                  />
                  <ActionIcon
                    icon={Trash2}
                    label="حذف"
                    tone="red"
                    onClick={() => handleDelete(question.id)}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {canManage && (
        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editing ? "ویرایش پرسش" : "پرسش جدید"}
        >
          <QualificationQuestionForm
            initialData={editing}
            onDone={() => setModalOpen(false)}
          />
        </Modal>
      )}
    </div>
  );
}
