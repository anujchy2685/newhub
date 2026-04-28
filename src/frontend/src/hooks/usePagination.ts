import { useCallback, useState } from "react";

export interface PaginationState {
  page: number;
  pageSize: number;
  offset: bigint;
  limit: bigint;
}

export interface UsePaginationReturn extends PaginationState {
  totalPages: number;
  canGoNext: boolean;
  canGoPrev: boolean;
  goToPage: (page: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  setPageSize: (size: number) => void;
  reset: () => void;
}

export function usePagination(
  total: number,
  initialPageSize = 10,
): UsePaginationReturn {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(initialPageSize);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const offset = BigInt((page - 1) * pageSize);
  const limit = BigInt(pageSize);

  const goToPage = useCallback(
    (p: number) => setPage(Math.max(1, Math.min(p, totalPages))),
    [totalPages],
  );

  const nextPage = useCallback(() => goToPage(page + 1), [page, goToPage]);
  const prevPage = useCallback(() => goToPage(page - 1), [page, goToPage]);

  const setPageSize = useCallback((size: number) => {
    setPageSizeState(size);
    setPage(1);
  }, []);

  const reset = useCallback(() => {
    setPage(1);
    setPageSizeState(initialPageSize);
  }, [initialPageSize]);

  return {
    page,
    pageSize,
    offset,
    limit,
    totalPages,
    canGoNext: page < totalPages,
    canGoPrev: page > 1,
    goToPage,
    nextPage,
    prevPage,
    setPageSize,
    reset,
  };
}
