import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { UsePaginationReturn } from "../../hooks/usePagination";

interface PaginationProps
  extends Pick<
    UsePaginationReturn,
    | "page"
    | "totalPages"
    | "canGoNext"
    | "canGoPrev"
    | "goToPage"
    | "nextPage"
    | "prevPage"
  > {
  total: number;
  pageSize: number;
  className?: string;
}

export function Pagination({
  page,
  totalPages,
  canGoNext,
  canGoPrev,
  goToPage,
  nextPage,
  prevPage,
  total,
  pageSize,
  className,
}: PaginationProps) {
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  // Generate page numbers to show
  const pages: (number | "...")[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push("...");
    for (
      let i = Math.max(2, page - 1);
      i <= Math.min(totalPages - 1, page + 1);
      i++
    ) {
      pages.push(i);
    }
    if (page < totalPages - 2) pages.push("...");
    pages.push(totalPages);
  }

  return (
    <div
      className={cn("flex items-center justify-between", className)}
      data-ocid="pagination.panel"
    >
      <p className="text-sm text-muted-foreground">
        Showing {start}–{end} of {total}
      </p>
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          onClick={prevPage}
          disabled={!canGoPrev}
          data-ocid="pagination_prev"
          aria-label="Previous page"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>

        {pages.map((p, i) =>
          p === "..." ? (
            <span
              key={`ellipsis-before-${pages[i + 1] ?? "end"}`}
              className="px-2 text-muted-foreground text-sm"
            >
              …
            </span>
          ) : (
            <Button
              key={p}
              variant={p === page ? "default" : "outline"}
              size="sm"
              onClick={() => goToPage(p)}
              data-ocid={`pagination.page.${p}`}
              className="min-w-[2rem]"
            >
              {p}
            </Button>
          ),
        )}

        <Button
          variant="outline"
          size="sm"
          onClick={nextPage}
          disabled={!canGoNext}
          data-ocid="pagination_next"
          aria-label="Next page"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
