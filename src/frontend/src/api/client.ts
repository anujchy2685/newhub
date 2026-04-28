// API client — shared actor hook for all API modules
import { useActor } from "@caffeineai/core-infrastructure";
import { createActor } from "../backend";

export function useBackendActor() {
  return useActor(createActor);
}

export const API_STALE_TIME = 30_000;
export const API_CACHE_TIME = 5 * 60 * 1000;
