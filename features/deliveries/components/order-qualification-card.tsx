"use client";

// features/deliveries/components/order-qualification-card.tsx
import { useState } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { InfoTile } from "@/components/ui/info-tile";
import { Input } from "@/components/ui/input";
import { SectionCard } from "@/components/ui/section-card";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/lib/utils";
import {
  useOrderQualification,
  useSaveOrderQualification,
} from "../hooks/use-deliveries";
import type { QualificationQuestion } from "../types";

interface AnswerState {
  answer_text: string;
  score: string;
}

export function OrderQualificationCard({ invoiceId }: { invoiceId: number }) {
  const { data: qualification, isLoading } = useOrderQualification(invoiceId);
  const save = useSaveOrderQualification();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, AnswerState>>({});

  if (isLoading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-main-500" />
      </div>
    );
  }

  if (!qualification) return null;

  const questions = qualification.questions ?? [];

  if (qualification.completed) {
    return (
      <SectionCard title="ارزیابی سفارش" headerStyle="bar">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <InfoTile
              label="میانگین امتیاز"
              value={
                qualification.average != null
                  ? `${qualification.average} از ۱۰`
                  : "—"
              }
            />
            <InfoTile
              label="تعداد پاسخ‌ها"
              value={`${qualification.answered_count} از ${qualification.total_count}`}
            />
            <InfoTile
              label="وضعیت"
              value={<Badge tone="green">تکمیل شده</Badge>}
            />
          </div>

          <div className="flex flex-col gap-3">
            {questions.map((question) => (
              <div
                key={question.id}
                className="rounded-lg border border-gray-200 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-gray-900">
                    {question.question}
                  </span>
                  <Badge tone="blue">{question.score ?? "—"} از ۱۰</Badge>
                </div>
                {question.description && (
                  <p className="mt-1 text-xs text-gray-500">
                    {question.description}
                  </p>
                )}
                <p className="mt-2 text-xs text-gray-700">
                  {question.answer_text ?? "—"}
                </p>
              </div>
            ))}
          </div>
        </div>
      </SectionCard>
    );
  }

  if (questions.length === 0) {
    return (
      <Alert tone="info" title="ارزیابی سفارش">
        سوال فعالی برای ارزیابی تعریف نشده است.
      </Alert>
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

  const current = questions[currentIndex];
  const currentAnswer = answerFor(current);
  const isLast = currentIndex === questions.length - 1;

  const handleSubmit = () => {
    const payload = questions.map((question) => {
      const answer = answerFor(question);
      return {
        question_id: question.id,
        answer_text: answer.answer_text.trim(),
        score: Number(answer.score),
      };
    });

    if (
      payload.some(
        (answer) =>
          !answer.answer_text || answer.score < 1 || answer.score > 10
      )
    ) {
      toast.error("پاسخ و امتیاز (۱ تا ۱۰) همه سوالات الزامی است");
      return;
    }

    save.mutate(
      { invoiceId, payload: { answers: payload } },
      {
        onSuccess: () => toast.success("ارزیابی سفارش ثبت شد"),
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "ثبت ارزیابی ناموفق بود")),
      }
    );
  };

  return (
    <SectionCard title="ارزیابی سفارش" headerStyle="bar">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>
            سوال {currentIndex + 1} از {questions.length}
          </span>
          <span>{qualification.answered_count} پاسخ ثبت شده</span>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <h3 className="text-sm font-bold text-gray-900">
              {current.question}
            </h3>
            {current.description && (
              <p className="mt-1 text-xs text-gray-500">
                {current.description}
              </p>
            )}
          </div>

          <FormField label="پاسخ *">
            <Textarea
              rows={3}
              value={currentAnswer.answer_text}
              onChange={(event) =>
                updateAnswer(current, { answer_text: event.target.value })
              }
              placeholder="پاسخ مشتری..."
            />
          </FormField>

          <FormField label="امتیاز (۱ تا ۱۰) *">
            <Input
              type="number"
              min={1}
              max={10}
              dir="ltr"
              value={currentAnswer.score}
              onChange={(event) =>
                updateAnswer(current, { score: event.target.value })
              }
            />
          </FormField>
        </div>

        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            disabled={currentIndex <= 0}
            onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))}
          >
            <ChevronRight className="h-4 w-4" />
            قبلی
          </Button>

          {isLast ? (
            <Button
              variant="default"
              onClick={handleSubmit}
              disabled={save.isPending}
            >
              {save.isPending ? "در حال ثبت..." : "ثبت پاسخ‌ها"}
            </Button>
          ) : (
            <Button
              variant="default"
              onClick={() =>
                setCurrentIndex((index) =>
                  Math.min(questions.length - 1, index + 1)
                )
              }
            >
              بعدی
              <ChevronLeft className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </SectionCard>
  );
}
