// features/users/components/user-section.tsx
"use client";

import { useState, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Plus, User, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { PageHeader } from "@/components/layout/page-header";
import { useDataTableParams } from "@/features/data-table";
import { Admin, AdminQueryParams } from "@/features/users/types/user.types";
import { AdminFormValues } from "@/features/users/schemas/user.schema";
import { useAdmins, useDepartments, useAdminMutations } from "@/features/users/hooks/use-users";
import { AdminTable } from "./user-table";
import { cn } from "@/lib/utils";
import { UserFormModal } from "./user-form-modal";
import { UserViewModal } from "./user-view-modal";
import { PermissionEditorModal } from "./permission-editor-modal";
import { DepartmentSection } from "./department-section";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data
      ?.message || "خطایی رخ داد. دوباره تلاش کنید."
  );
}

export function UserSection() {
  const queryClient = useQueryClient();
  const {
    createAdmin: createMutation,
    updateAdmin: updateMutation,
    suspendAdmin: suspendMutation,
    activateAdmin: activateMutation,
  } = useAdminMutations();

  const [activeTab, setActiveTab] = useState<"admins" | "departments">("admins");
  const [filterDepartment, setFilterDepartment] = useState<number | "all">("all");

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<Admin | null>(null);
  const [viewUserModalOpen, setViewUserModalOpen] = useState(false);
  const [viewingUser, setViewingUser] = useState<Admin | null>(null);
  const [permissionAdmin, setPermissionAdmin] = useState<Admin | null>(null);

  const {
    page,
    perPage,
    sortBy,
    sortDir,
    searchQuery,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data: adminsData, isLoading } = useAdmins({
    page,
    per_page: perPage,
    sort_by: sortBy as AdminQueryParams["sort_by"],
    sort_dir: sortDir,
    search: searchQuery,
    department_id: filterDepartment === "all" ? undefined : filterDepartment,
  });

  const { data: departmentsData } = useDepartments();

  const departmentOptions = useMemo(
    () => [
      { value: "all", label: "همه واحدها" },
      ...(departmentsData?.data?.map((d) => ({ value: String(d.id), label: d.name })) ?? []),
    ],
    [departmentsData]
  );

  const handleCreate = () => {
    setEditingUser(null);
    setUserModalOpen(true);
  };

  const handleEdit = (admin: Admin) => {
    setEditingUser(admin);
    setUserModalOpen(true);
  };

  const handleView = (admin: Admin) => {
    setViewingUser(admin);
    setViewUserModalOpen(true);
  };

  const handlePermissions = (admin: Admin) => {
    setPermissionAdmin(admin);
  };

  const handleSuspend = (id: number) => {
    if (confirm("آیا از تعلیق این ادمین اطمینان دارید؟")) {
      suspendMutation.mutate(id, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["admins"] });
          toast.success("ادمین با موفقیت تعلیق شد");
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      });
    }
  };

  const handleActivate = (id: number) => {
    if (confirm("آیا از فعال‌سازی این ادمین اطمینان دارید؟")) {
      activateMutation.mutate(id, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["admins"] });
          toast.success("ادمین با موفقیت فعال شد");
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      });
    }
  };

  const handleUserSubmit = (values: AdminFormValues) => {
    if (editingUser) {
      updateMutation.mutate(
        { id: editingUser.id, payload: values },
        {
          onSuccess: () => {
            toast.success("ادمین با موفقیت بروزرسانی شد");
            setUserModalOpen(false);
            queryClient.invalidateQueries({ queryKey: ["admins"] });
          },
          onError: (error) => toast.error(getErrorMessage(error)),
        }
      );
    } else {
      createMutation.mutate(values, {
        onSuccess: () => {
          toast.success("ادمین با موفقیت ایجاد شد");
          setUserModalOpen(false);
          queryClient.invalidateQueries({ queryKey: ["admins"] });
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      });
    }
  };

  const handleClearFilters = () => setFilterDepartment("all");

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="ادمین‌ها و نقش‌های سازمانی"
        description="مدیریت ادمین‌ها، واحدها و نقش‌های سازمانی"
      />

      <div className="flex justify-end">
        <div className="inline-flex items-center rounded-lg bg-gray-100 p-1">
          {(
            [
              { key: "admins" as const, label: "ادمین‌ها", icon: User },
              { key: "departments" as const, label: "واحدها و نقش‌ها", icon: Building2 },
            ]
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors",
                activeTab === tab.key
                  ? "bg-white text-main-600 shadow-sm"
                  : "text-gray-600 hover:bg-gray-50"
              )}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "admins" && (
        <>
          <div className="rounded-xl border border-gray-200 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-base font-semibold text-gray-900">ادمین‌ها</h3>
              <div className="flex items-center gap-2">
                <Button variant="primary" size="sm" onClick={handleCreate}>
                  <Plus className="h-4 w-4" />
                  تعریف ادمین جدید
                </Button>
              </div>
            </div>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Select
                options={departmentOptions}
                value={
                  departmentOptions.find(
                    (o) => o.value === (filterDepartment === "all" ? "all" : String(filterDepartment))
                  ) ?? null
                }
                onChange={(opt) => setFilterDepartment(opt ? (opt.value === "all" ? "all" : Number(opt.value)) : "all")}
                placeholder="همه واحدها"
                isClearable={false}
              />
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-xs font-medium text-blue-600 hover:text-blue-800"
              >
                پاک کردن فیلتر
              </button>
            </div>
          </div>

          <AdminTable
            data={adminsData?.data || []}
            totalRecords={adminsData?.meta?.total || 0}
            pagination={pagination}
            onPaginationChange={handlePaginationChange}
            sorting={sorting}
            onSortingChange={handleSortingChange}
            onEdit={handleEdit}
            onSuspend={handleSuspend}
            onActivate={handleActivate}
            onView={handleView}
            onPermissions={handlePermissions}
            isLoading={isLoading}
          />
        </>
      )}

      {activeTab === "departments" && <DepartmentSection />}

      <UserFormModal
        open={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        editingUser={editingUser}
        onSubmit={handleUserSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
        departments={departmentsData?.data || []}
      />

      <UserViewModal
        open={viewUserModalOpen}
        onClose={() => setViewUserModalOpen(false)}
        user={viewingUser}
      />

      <PermissionEditorModal
        open={!!permissionAdmin}
        onClose={() => setPermissionAdmin(null)}
        admin={permissionAdmin}
      />
    </div>
  );
}