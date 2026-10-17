"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Tabs, type TabItem } from "@/components/ui/tabs";
import { SlaStagesTab } from "./sla-stages-tab";
import { DataRulesTab } from "./data-rules-tab";
import { QualificationQuestionsTab } from "./qualification-questions-tab";

type SettingsTab = "sla" | "data" | "questions";

const TABS: readonly TabItem<SettingsTab>[] = [
  { key: "sla", label: "چرخه و SLA" },
  { key: "data", label: "پروفایل و داده" },
  { key: "questions", label: "بانک پرسش‌های رضایت" },
];

export function CrmSettingsPage() {
  const [tab, setTab] = useState<SettingsTab>("sla");

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="تنظیمات CRM"
        description="پیکربندی چرخه و SLA، قواعد داده و بانک پرسش‌های رضایت"
      />

      <Tabs items={TABS} value={tab} onChange={setTab} />

      <div className="pt-2">
        {tab === "sla" && <SlaStagesTab />}
        {tab === "data" && <DataRulesTab />}
        {tab === "questions" && <QualificationQuestionsTab />}
      </div>
    </div>
  );
}
