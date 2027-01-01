"use client";

// features/dashboard/components/dashboard-settings-tab.tsx
import { useMemo, useState } from "react";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import {
  LayoutGrid,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
} from "lucide-react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/utils";
import { useRoles } from "@/features/users/hooks/use-roles";
import {
  useDashboardCatalog,
  useResetRoleDashboard,
  useRoleDashboard,
  useSaveRoleDashboard,
} from "../hooks/use-dashboard";
import { getWidgetLabel } from "../lib/widget-config";
import {
  WIDGET_DOMAIN_LABELS,
  WIDGET_DOMAIN_ORDER,
  canRoleUseWidget,
  isWidgetExcludedForRole,
  type WidgetDomain,
} from "../lib/widget-registry";
import type {
  DashboardLayoutItem,
  DashboardWidgetCatalogItem,
  RoleDashboardLayout,
} from "../types";
import type { Role } from "@/features/users/types/user.types";
import { SortableWidgetItem } from "./sortable-widget-item";
import { WidgetIcon } from "./widget-icon";

const EMPTY_ROLES: Role[] = [];
const EMPTY_WIDGETS: DashboardWidgetCatalogItem[] = [];

interface DashboardSettingsTabProps {
  /** True when the acting admin has `admins.roles.assign`. */
  canEdit: boolean;
}

/** Maps a widget key prefix to its shared domain bucket. */
function getWidgetDomain(key: string): WidgetDomain {
  const prefix = key.split(".")[0];
  switch (prefix) {
    case "leads":
      return "leads";
    case "crm":
    case "happy_calls":
      return "crm";
    case "suppliers":
    case "inquiries":
      return "suppliers";
    case "pre_invoices":
    case "invoices":
    case "sales_meetings":
    case "sale_pricing":
      return "sales";
    case "production_batches":
    case "deliveries":
      return "production";
    case "finance":
      return "finance";
    case "operation_decisions":
      return "operations";
    case "data_entry_requests":
      return "data";
    case "design_projects":
      return "design";
    default:
      return "operations";
  }
}

export function DashboardSettingsTab({ canEdit }: DashboardSettingsTabProps) {
  const { data: rolesData, isLoading: rolesLoading } = useRoles({
    per_page: 100,
  });
  const { data: catalog, isLoading: catalogLoading } = useDashboardCatalog();
  const roles = rolesData?.data ?? EMPTY_ROLES;
  const catalogWidgets = catalog?.widgets ?? EMPTY_WIDGETS;

  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const effectiveRoleId = selectedRoleId ?? roles[0]?.id ?? null;
  const selectedRole = roles.find((role) => role.id === effectiveRoleId);

  const { data: roleLayout, isLoading: layoutLoading } =
    useRoleDashboard(effectiveRoleId);

  const isLoading = rolesLoading || catalogLoading;

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-gray-200 bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              تنظیمات داشبورد
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              ویجت‌های نمایش‌داده‌شده در داشبورد هر نقش را تعیین کنید؛ چیدمان و عرض آن‌ها به صورت خودکار تنظیم می‌شود.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label
              className="text-xs font-medium text-gray-500"
              htmlFor="dashboard-role"
            >
              نقش:
            </label>
            <select
              id="dashboard-role"
              value={effectiveRoleId ?? ""}
              onChange={(event) =>
                setSelectedRoleId(
                  event.target.value ? Number(event.target.value) : null
                )
              }
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:border-main-500 focus:outline-none"
            >
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.label} ({role.name})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {roles.length === 0 ? (
        <p className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
          نقشی برای تنظیم وجود ندارد.
        </p>
      ) : layoutLoading || !selectedRole || !roleLayout ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-gray-200 bg-white">
          <Loader2 className="h-7 w-7 animate-spin text-main-500" />
        </div>
      ) : (
        <RoleLayoutEditor
          key={selectedRole.id}
          role={selectedRole}
          catalogWidgets={catalogWidgets}
          roleLayout={roleLayout}
          canEdit={canEdit}
        />
      )}
    </div>
  );
}

interface RoleLayoutEditorProps {
  role: Role;
  catalogWidgets: DashboardWidgetCatalogItem[];
  roleLayout: RoleDashboardLayout;
  canEdit: boolean;
}

function RoleLayoutEditor({
  role,
  catalogWidgets,
  roleLayout,
  canEdit,
}: RoleLayoutEditorProps) {
  const initialItems: DashboardLayoutItem[] = roleLayout.widgets.map((item) => ({
    key: item.key,
    size:
      catalogWidgets.find((widget) => widget.key === item.key)?.default_span ??
      item.size,
  }));
  const [draft, setDraft] = useState<DashboardLayoutItem[]>(initialItems);
  const [initial, setInitial] = useState<DashboardLayoutItem[]>(initialItems);

  const saveMutation = useSaveRoleDashboard(role.id);
  const resetMutation = useResetRoleDashboard(role.id);

  const catalogByKey = useMemo(
    () =>
      new Map<string, DashboardWidgetCatalogItem>(
        catalogWidgets.map((widget) => [widget.key, widget])
      ),
    [catalogWidgets]
  );

  const catalogByDomain = useMemo(() => {
    // Preserve catalog order inside the shared domain buckets. Widgets whose
    // `excluded_roles` matches the selected role are hidden from the picker
    // (super-admin bypasses; roles-permissions.md §4 + dashboard.md §1).
    const grouped = new Map<WidgetDomain, DashboardWidgetCatalogItem[]>();
    for (const widget of catalogWidgets) {
      if (isWidgetExcludedForRole(role, widget)) continue;
      const domain = getWidgetDomain(widget.key);
      const bucket = grouped.get(domain) ?? [];
      bucket.push(widget);
      grouped.set(domain, bucket);
    }
    return grouped;
  }, [catalogWidgets, role]);

  const draftKeys = useMemo(() => new Set(draft.map((item) => item.key)), [draft]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const isDirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(initial),
    [draft, initial]
  );

  const permittedForRole = (widget: DashboardWidgetCatalogItem): boolean =>
    canRoleUseWidget(role, widget);

  const addWidget = (widget: DashboardWidgetCatalogItem) => {
    if (draftKeys.has(widget.key)) return;
    setDraft((current) => [
      ...current,
      { key: widget.key, size: widget.default_span },
    ]);
  };

  const removeWidget = (key: string) => {
    setDraft((current) => current.filter((item) => item.key !== key));
  };

  const TYPE_ORDER: Record<string, number> = {
    metric: 0,
    chart: 1,
    table: 2,
    list: 2,
  };

  const handleAutoArrange = () => {
    const catalogOrder = new Map(
      catalogWidgets.map((widget, index) => [widget.key, index])
    );
    setDraft((current) =>
      [...current].sort((a, b) => {
        const typeA = TYPE_ORDER[catalogByKey.get(a.key)?.type ?? ""] ?? 9;
        const typeB = TYPE_ORDER[catalogByKey.get(b.key)?.type ?? ""] ?? 9;
        if (typeA !== typeB) return typeA - typeB;
        return (
          (catalogOrder.get(a.key) ?? Number.MAX_SAFE_INTEGER) -
          (catalogOrder.get(b.key) ?? Number.MAX_SAFE_INTEGER)
        );
      })
    );
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (!canEdit) return;
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = draft.findIndex((item) => item.key === active.id);
    const newIndex = draft.findIndex((item) => item.key === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    setDraft((current) => arrayMove(current, oldIndex, newIndex));
  };

  const handleSave = () => {
    const payload = draft.map((item) => ({ key: item.key }));
    saveMutation.mutate(payload, {
      onSuccess: () => {
        setInitial(draft);
        toast.success("تنظیمات داشبورد نقش ذخیره شد.");
      },
      onError: (error) => {
        toast.error(
          getApiErrorMessage(error, "خطا در ذخیره‌سازی تنظیمات داشبورد.")
        );
      },
    });
  };

  const handleReset = () => {
    if (!confirm("تنظیمات داشبورد این نقش به حالت پیش‌فرض (تنظیم‌نشده) بازگردد؟")) {
      return;
    }
    resetMutation.mutate(undefined, {
      onSuccess: () => {
        setDraft([]);
        setInitial([]);
        toast.success("تنظیمات داشبورد نقش بازنشانی شد.");
      },
      onError: (error) => {
        toast.error(
          getApiErrorMessage(error, "خطا در بازنشانی تنظیمات داشبورد.")
        );
      },
    });
  };

  const layoutConfigured = roleLayout.configured || initial.length > 0;
  const savedIsEmpty =
    layoutConfigured && roleLayout.widgets.length === 0 && initial.length === 0;

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-gray-900">
                چیدمان داشبورد {role.label}
              </h3>
              {layoutConfigured ? (
                savedIsEmpty ? (
                  <Badge tone="amber">ذخیره‌شده (خالی)</Badge>
                ) : (
                  <Badge tone="green">تنظیم‌شده</Badge>
                )
              ) : (
                <Badge tone="gray">تنظیم‌نشده</Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              {canEdit && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleAutoArrange}
                  disabled={draft.length < 2}
                  title="چیدمان خودکار بر اساس نوع ویجت‌ها"
                >
                  <LayoutGrid className="h-4 w-4" />
                  چیدمان خودکار
                </Button>
              )}
              {canEdit && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={handleReset}
                  disabled={resetMutation.isPending || !layoutConfigured}
                >
                  <RotateCcw className="h-4 w-4" />
                  بازنشانی
                </Button>
              )}
              {canEdit && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSave}
                  disabled={saveMutation.isPending || !isDirty}
                >
                  {saveMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  ذخیره
                </Button>
              )}
            </div>
          </div>

          {!canEdit && (
            <p className="mb-3 flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
              <ShieldAlert className="h-4 w-4" />
              شما دسترسی ویرایش تنظیمات داشبورد را ندارید.
            </p>
          )}

          {draft.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-sm text-gray-500">
              {layoutConfigured
                ? "این نقش دارای چیدمان ذخیره‌شده و خالی است؛ داشبورد آن خالی نمایش داده می‌شود."
                : "هنوز ویجتی برای این نقش تنظیم نشده است."}
              {canEdit && (
                <p className="mt-1 text-xs text-gray-400">
                  از فهرست ویجت‌ها در کنار، ویجت اضافه کنید.
                </p>
              )}
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={draft.map((item) => item.key)}
                strategy={rectSortingStrategy}
              >
                <div className="grid grid-cols-12 gap-3">
                  {draft.map((item) => {
                    const catalogItem = catalogByKey.get(item.key);
                    return (
                      <SortableWidgetItem
                        key={item.key}
                        item={item}
                        catalogItem={catalogItem}
                        permitted={
                          catalogItem ? permittedForRole(catalogItem) : false
                        }
                        canEdit={canEdit}
                        onRemove={removeWidget}
                      />
                    );
                  })}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>
      </div>

      <aside className="rounded-2xl border border-gray-200 bg-white p-4 xl:sticky xl:top-6">
        <h3 className="mb-3 text-sm font-bold text-gray-900">فهرست ویجت‌ها</h3>
        <p className="mb-3 text-xs text-gray-500">
          ویجت‌هایی که نقش دسترسی لازم را ندارد غیرفعال نمایش داده می‌شوند.
        </p>
        <div className="max-h-[560px] space-y-4 overflow-y-auto pl-1">
          {WIDGET_DOMAIN_ORDER.map((domain) => {
            const items = catalogByDomain.get(domain);
            if (!items || items.length === 0) return null;
            return (
              <div key={domain} className="space-y-1.5">
                <p className="text-[11px] font-medium text-gray-400">
                  {WIDGET_DOMAIN_LABELS[domain]}
                </p>
                {items.map((widget) => {
                  const added = draftKeys.has(widget.key);
                  const permitted = permittedForRole(widget);
                  const disabled = added || !permitted || !canEdit;
                  return (
                    <button
                      key={widget.key}
                      type="button"
                      disabled={disabled}
                      onClick={() => addWidget(widget)}
                      title={
                        added
                          ? "قبلاً اضافه شده است"
                          : !permitted
                            ? "نقش دسترسی لازم را ندارد"
                            : "افزودن ویجت"
                      }
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-gray-200 px-2.5 py-2 text-right text-xs transition-colors hover:border-main-300 hover:bg-main-50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-gray-200 disabled:hover:bg-white"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <WidgetIcon
                          widgetKey={widget.key}
                          className="h-4 w-4 shrink-0 text-gray-400"
                        />
                        <span className="truncate text-gray-700">
                          {getWidgetLabel(widget.key, widget.label)}
                        </span>
                      </span>
                      {added ? (
                        <Badge tone="green">اضافه شده</Badge>
                      ) : !permitted ? (
                        <Badge tone="gray">بدون دسترسی</Badge>
                      ) : (
                        <Plus className="h-4 w-4 shrink-0 text-gray-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
}