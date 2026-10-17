"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Tabs, type TabItem } from "@/components/ui/tabs";
import { WeeklyHoursTab } from "./weekly-hours-tab";
import { RulesTab } from "./rules-tab";

type SettingsTab = "hours" | "rules";

const TABS: readonly TabItem<SettingsTab>[] = [
  { key: "hours", label: "ساعات کاری هفتگی" },
  { key: "rules", label: "استثناها و تعطیلات" },
];

export function ShowroomSettingsPage() {
  const [tab, setTab] = useState<SettingsTab>("hours");

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="تنظیمات شوروم"
        description="ساعات کاری هفتگی و استثناهای تقویم شوروم"
      />

      <Tabs items={TABS} value={tab} onChange={setTab} />

      <div className="pt-2">
        {tab === "hours" && <WeeklyHoursTab />}
        {tab === "rules" && <RulesTab />}
      </div>
    </div>
  );
}
