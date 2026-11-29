"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

interface CustomerProfileTablePaginationProps {
  page: number;
  lastPage: number;
  shown: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function CustomerProfileTablePagination({
  page,
  lastPage,
  shown,
  total,
  onPageChange,
}: CustomerProfileTablePaginationProps) {
  return (
    <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 p-3">
      <span className="text-xs font-medium text-gray-600">
        نمایش {formatPrice(shown)} از {formatPrice(total)} مورد
      </span>
      <div className="flex gap-1">
        <Button
          variant="outline"
          size="sm"
          className="h-8 w-8 p-0"
          disabled={page <= 1}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          aria-label="صفحه قبل"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        {Array.from({ length: lastPage }, (_, index) => index + 1).map(
          (pageNumber) => (
            <Button
              key={pageNumber}
              variant={pageNumber === page ? "default" : "outline"}
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => onPageChange(pageNumber)}
              aria-label={`صفحه ${pageNumber}`}
            >
              {pageNumber}
            </Button>
          )
        )}
        <Button
          variant="outline"
          size="sm"
          className="h-8 w-8 p-0"
          disabled={page >= lastPage}
          onClick={() => onPageChange(Math.min(lastPage, page + 1))}
          aria-label="صفحه بعد"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
