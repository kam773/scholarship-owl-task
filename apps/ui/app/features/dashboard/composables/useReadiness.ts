import type {
  ChecklistItem,
  Program,
  ReadinessResult,
  TimelineEvent,
} from "@repo/types";
import {useApi} from "~/composables/useApi";

export function useReadiness(profileId: string, programId: string) {
  const api = useApi();

  const program = ref<Program | null>(null);
  const items = ref<ChecklistItem[]>([]);
  const readiness = ref<ReadinessResult | null>(null);
  const timeline = ref<TimelineEvent[]>([]);
  const loading = ref(true);
  const loadError = ref<string | null>(null);

  const score = computed(() => readiness.value?.readinessScore ?? 0);
  const missing = computed(() => readiness.value?.missingRequirements ?? []);

  async function load() {
    loading.value = true;
    loadError.value = null;
    try {
      const [fetchedProgram, fetchedItems, fetchedReadiness, fetchedTimeline] =
        await Promise.all([
          api.get<Program>(`/api/programs/${programId}`),
          api.get<ChecklistItem[]>("/api/checklist", {profileId, programId}),
          api.get<ReadinessResult>("/api/checklist/readiness", {
            profileId,
            programId,
          }),
          api.get<TimelineEvent[]>("/api/checklist/timeline", {
            profileId,
            programId,
          }),
        ]);
      program.value = fetchedProgram;
      items.value = fetchedItems;
      readiness.value = fetchedReadiness;
      timeline.value = fetchedTimeline;
    } catch (err) {
      loadError.value =
        err instanceof Error ? err.message : "Failed to load checklist.";
    } finally {
      loading.value = false;
    }
  }

  function optimisticUpdate(
    id: string,
    status: ChecklistItem["status"],
    notes?: string,
  ) {
    const item = items.value.find((i) => i.id === id);
    if (!item) return;
    item.status = status;
    if (notes !== undefined) item.notes = notes;
  }

  async function refreshSidebar() {
    const [fetchedReadiness, fetchedTimeline] = await Promise.all([
      api.get<ReadinessResult>("/api/checklist/readiness", {
        profileId,
        programId,
      }),
      api.get<TimelineEvent[]>("/api/checklist/timeline", {
        profileId,
        programId,
      }),
    ]);
    readiness.value = fetchedReadiness;
    timeline.value = fetchedTimeline;
  }

  async function toggleItem(item: ChecklistItem) {
    const originalStatus = item.status;
    const nextStatus = originalStatus === "complete" ? "pending" : "complete";
    optimisticUpdate(item.id, nextStatus);
    try {
      await api.patch(`/api/checklist/${item.id}`, {
        status: nextStatus,
        notes: item.notes ?? undefined,
      });
      await refreshSidebar();
    } catch {
      optimisticUpdate(item.id, originalStatus);
    }
  }

  async function saveNotes(item: ChecklistItem, notes: string) {
    optimisticUpdate(item.id, item.status, notes);
    try {
      await api.patch(`/api/checklist/${item.id}`, {
        status: item.status,
        notes,
      });
    } catch {
      optimisticUpdate(item.id, item.status, item.notes ?? "");
    }
  }

  onMounted(load);

  return {
    program,
    items,
    readiness,
    timeline,
    loading,
    loadError,
    score,
    missing,
    toggleItem,
    saveNotes,
  };
}
