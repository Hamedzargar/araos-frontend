"use client";

// features/deliveries/components/order-qualification-page.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  History,
  Loader2,
} from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { InfoTile } from "@/components/ui/info-tile";
import { SectionCard } from "@/components/ui/section-card";
import { Textarea } from "@/components/ui/textarea";
import { cn, getApiErrorMessage } from "@/lib/utils";
import {
  can,
  canManageDeliveries,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useDelivery,
  useOrderQualification,
  useSaveOrderQualification,
} from "../hooks/use-deliveries";
import type {
  DeliveryOrder,
  QualificationQuestion,
} from "../types";
import { OrderLeadHistoryModal } from "./order-lead-history-modal";

interface AnswerState {
  answer_text: string;
  score: string;
}

const LIST_HREF = "/dashboard/deliveries/qualifications";

function OrderInfoCard({
  order,
  onShowHistory,
}: {
  order: DeliveryOrder;
  onShowHistory: () => void;
}) {
  return (
    <SectionCard contentClassName="flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <h2 className="text-right text-sm font-bold text-gray-900">
          اطلاعات سفارش
        </h2>
        {/* sady: دکمه تاریخچه کامل لید */}
        {order.lead_id && (
          <button
            type="button"
            onClick={onShowHistory}
            title="تاریخچه لید"
            aria-label="تاریخچه لید"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-main-200 bg-main-50 px-4 py-2 text-sm font-medium text-main-700 transition hover:bg-main-100"
          >
            <History className="h-4 w-4" />
            تاریخچه لید
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <InfoTile
          label="مشتری"
          value={order.customer?.legal_name ?? "—"}
        />
        <InfoTile
          label="کد سفارش"
          value={<span dir="ltr">{order.id}</span>}
        />
        <InfoTile
          label="وضعیت سفارش"
          value={order.status_label ?? order.status}
        />
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <InfoTile
          label="تاریخ تحویل"
          value={order.delivery?.delivered_at ?? "—"}
        />
        <InfoTile
          label="تحویل‌گیرنده"
          value={order.delivery?.receiver_name ?? "—"}
        />
        <InfoTile
          label="تعداد سفارش"
          value={
            order.order_quantity != null
              ? `${order.order_quantity} عدد`
              : "—"
          }
        />
      </div>
    </SectionCard>
  );
}

function scoreTone(score: number | null | undefined) {
  if (score == null) return "bg-gray-100 text-gray-600";
  if (score <= 4) return "bg-red-100 text-red-600";
  if (score <= 7) return "bg-amber-100 text-amber-700";
  return "bg-green-100 text-green-700";
}

function satisfactionLabel(average: number | null | undefined) {
  if (average == null) return "—";
  if (average >= 9) return "رضایت عالی";
  if (average >= 7) return "رضایت خوب";
  if (average >= 5) return "رضایت متوسط";
  return "رضایت پایین";
}

export function OrderQualificationPage({ invoiceId }: { invoiceId: number }) {
  const router = useRouter();
  const { data: order, isLoading: orderLoading } = useDelivery(invoiceId);
  const qualificationQuery = useOrderQualification(
    invoiceId,
    !!order && !!order.delivery && order.has_assigned_crm_specialist !== false
  );
  const qualification = qualificationQuery.data;
  const save = useSaveOrderQualification();
  const { data: permissions } = usePermissions();
  const canManage =
    canManageDeliveries(permissions) ||
    can(permissions, "crm.happy-calls.evaluate");
  const listHref = LIST_HREF;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, AnswerState>>({});
  const [historyOpen, setHistoryOpen] = useState(false);

  if (orderLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!order) return null;

  const back = () => router.push(listHref);

  if (!order.delivery) {
    return (
      <div className="flex w-full flex-col gap-4">
        <Button variant="ghost" size="sm" className="self-start" onClick={back}>
          <ArrowRight className="h-4 w-4" />
          بازگشت
        </Button>
        <Alert tone="warning" title="ارزیابی امکان‌پذیر نیست">
          فقط سفارش‌های تحویل‌شده به مشتری قابل ارزیابی هستند.
        </Alert>
      </div>
    );
  }

  if (order.has_assigned_crm_specialist === false) {
    return (
      <div className="flex w-full flex-col gap-4">
        <Button variant="ghost" size="sm" className="self-start" onClick={back}>
          <ArrowRight className="h-4 w-4" />
          بازگشت
        </Button>
        <Alert tone="warning" title="در انتظار تخصیص کارشناس CRM">
          تا زمانی که کارشناس CRM به این سفارش تخصیص نیابد، ارزیابی امکان‌پذیر نیست.
        </Alert>
      </div>
    );
  }

  if (qualificationQuery.isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (qualificationQuery.isError) {
    return (
      <div className="flex w-full flex-col gap-4">
        <Button variant="ghost" size="sm" className="self-start" onClick={back}>
          <ArrowRight className="h-4 w-4" />
          بازگشت
        </Button>
        <Alert tone="warning" title="ارزیابی امکان‌پذیر نیست">
          {getApiErrorMessage(
            qualificationQuery.error,
            "دریافت اطلاعات ارزیابی ناموفق بود."
          )}
        </Alert>
      </div>
    );
  }

  if (!qualification) return null;

  const questions = qualification.questions ?? [];

  if (qualification.completed) {
    return (
      <div className="flex w-full flex-col gap-6">
        <div className="flex items-center justify-between border-b border-gray-200 pb-5">
          <h1 className="text-xl font-bold text-gray-900">
            نظرسنجی پس از تسویه
          </h1>
          <Button variant="ghost" size="sm" onClick={back}>
            <ArrowRight className="h-4 w-4" />
            بازگشت
          </Button>
        </div>

        <OrderInfoCard order={order} onShowHistory={() => setHistoryOpen(true)} />
        <OrderLeadHistoryModal
          invoiceId={invoiceId}
          open={historyOpen}
          onClose={() => setHistoryOpen(false)}
        />

        <SectionCard contentClassName="flex flex-col items-center gap-2 p-6 text-center">
          <div className="rounded-2xl bg-amber-100 px-8 py-3 text-4xl font-bold text-amber-800">
            {qualification.average != null
              ? qualification.average.toFixed(1)
              : "—"}
          </div>
          <p className="text-sm font-medium text-gray-600">
            امتیاز نهایی از ۱۰ • {satisfactionLabel(qualification.average)}
          </p>
        </SectionCard>

        <div className="flex flex-col gap-3">
          {questions.map((question) => (
            <div
              key={question.id}
              className="flex items-center gap-4 rounded-xl border border-gray-200 p-4"
            >
              <div
                className={cn(
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-lg font-bold",
                  scoreTone(question.score)
                )}
              >
                {question.score ?? "—"}
              </div>
              <div className="flex-1 text-right">
                <h3 className="mb-1 text-sm font-bold text-gray-900">
                  {question.question}
                </h3>
                <p className="text-xs text-gray-500">
                  {question.answer_text || "بدون توضیحات"}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-gray-200 pt-4">
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard/crm/customers")}
          >
            داشبورد CRM
          </Button>
          {order.customer?.id && (
            <Button
              variant="default"
              onClick={() =>
                router.push(`/dashboard/crm/customers/${order.customer?.id}`)
              }
            >
              مشاهده پروفایل مشتری
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex w-full flex-col gap-4">
        <Button variant="ghost" size="sm" className="self-start" onClick={back}>
          <ArrowRight className="h-4 w-4" />
          بازگشت
        </Button>
        <Alert tone="info" title="نظرسنجی در دسترس نیست">
          سوال فعالی برای ارزیابی سفارش تعریف نشده است.
        </Alert>
      </div>
    );
  }

  const answerFor = (question: QualificationQuestion): AnswerState =>
    answers[question.id] ?? {
      answer_text: question.answer_text ?? "",
      score: question.score != null ? String(question.score) : "",
    };

  const updateAnswer = (
    question: QualificationQuestion,
    patch: Partial<AnswerState>
  ) =>
    setAnswers((prev) => ({
      ...prev,
      [question.id]: { ...answerFor(question), ...patch },
    }));

  const validateAnswer = (question: QualificationQuestion) => {
    const answer = answerFor(question);
    if (!answer.answer_text.trim()) return "توضیحات پاسخ الزامی است.";
    const score = Number(answer.score);
    if (!Number.isFinite(score) || score < 1 || score > 10) {
      return "امتیاز باید بین ۱ تا ۱۰ باشد.";
    }
    return null;
  };

  const current = questions[currentIndex];
  const currentAnswer = answerFor(current);
  const isLast = currentIndex === questions.length - 1;

  const handleNext = () => {
    if (canManage) {
      const error = validateAnswer(current);
      if (error) {
        toast.error(error);
        return;
      }
    }
    setCurrentIndex((index) =>
      Math.min(questions.length - 1, index + 1)
    );
  };

  const handleSubmit = () => {
    for (const question of questions) {
      const error = validateAnswer(question);
      if (error) {
        toast.error(error);
        return;
      }
    }

    const payload = questions.map((question) => {
      const answer = answerFor(question);
      return {
        question_id: question.id,
        answer_text: answer.answer_text.trim(),
        score: Number(answer.score),
      };
    });

    save.mutate(
      { invoiceId, payload: { answers: payload } },
      {
        onSuccess: () => toast.success("نظرسنجی ثبت شد."),
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "ثبت نظرسنجی ناموفق بود.")),
      }
    );
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex items-center justify-between border-b border-gray-200 pb-5">
        <h1 className="text-xl font-bold text-gray-900">
          نظرسنجی پس از تسویه
        </h1>
        <Button variant="ghost" size="sm" onClick={back}>
          <ArrowRight className="h-4 w-4" />
          بازگشت
        </Button>
      </div>

      <OrderInfoCard order={order} onShowHistory={() => setHistoryOpen(true)} />
      <OrderLeadHistoryModal
        invoiceId={invoiceId}
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
      />

      {!canManage && (
        <Alert tone="info" title="دسترسی ثبت پاسخ">
          شما مجوز ثبت پاسخ پرسشنامه را ندارید.
        </Alert>
      )}

      <SectionCard contentClassName="flex flex-col gap-6 p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-1 gap-1">
            {questions.map((_, index) => (
              <div
                key={index}
                className={cn(
                  "h-1.5 flex-1 rounded-full",
                  index <= currentIndex ? "bg-green-600" : "bg-gray-200"
                )}
              />
            ))}
          </div>
          <span className="whitespace-nowrap rounded-full bg-blue-50 px-3 py-1 text-[11px] font-medium text-blue-700">
            پرسش {currentIndex + 1} از {questions.length}
          </span>
        </div>

        <div className="text-center">
          <h3 className="mb-2 text-base font-bold text-gray-900">
            {current.question}
          </h3>
          {current.description && (
            <p className="text-xs leading-relaxed text-gray-500">
              {current.description}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
            {Array.from({ length: 10 }, (_, index) => index + 1).map(
              (score) => {
                const selected = currentAnswer.score === String(score);
                return (
                  <button
                    key={score}
                    type="button"
                    disabled={!canManage}
                    onClick={() =>
                      updateAnswer(current, { score: String(score) })
                    }
                    className={cn(
                      "rounded-lg border py-3 text-sm font-bold transition-colors",
                      selected
                        ? "border-2 border-green-500 bg-green-50 text-green-800 shadow-sm"
                        : "border-gray-200 text-gray-800 hover:bg-gray-50"
                    )}
                  >
                    {score}
                  </button>
                );
              }
            )}
          </div>
          <div className="mt-1 flex justify-between px-1 text-[10px] text-gray-500">
            <span>۱۰ = کاملا راضی</span>
            <span>۱ = بسیار ناراضی</span>
          </div>
        </div>

        <FormField label="توضیحات پاسخ *">
          <Textarea
            rows={4}
            disabled={!canManage}
            value={currentAnswer.answer_text}
            onChange={(event) =>
              updateAnswer(current, { answer_text: event.target.value })
            }
            placeholder="نکته یا جمله مشتری را ثبت کنید"
          />
        </FormField>

        <div className="flex flex-wrap items-center justify-end gap-3">
          {currentIndex === 0 ? (
            <Button variant="outline" onClick={back}>
              عدم پاسخ مشتری
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() =>
                setCurrentIndex((index) => Math.max(0, index - 1))
              }
            >
              <ChevronRight className="h-4 w-4" />
              سوال قبلی
            </Button>
          )}

          {isLast ? (
            canManage && (
              <Button
                variant="default"
                onClick={handleSubmit}
                disabled={save.isPending}
              >
                {save.isPending
                  ? "در حال ثبت..."
                  : "ثبت نهایی و محاسبه امتیاز"}
              </Button>
            )
          ) : (
            <Button variant="default" onClick={handleNext}>
              ثبت و سوال بعدی
              <ChevronLeft className="h-4 w-4" />
            </Button>
          )}
        </div>
      </SectionCard>
    </div>
  );
}
