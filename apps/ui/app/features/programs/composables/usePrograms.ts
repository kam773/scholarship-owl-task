import type {DegreeType, Program} from "@repo/types";
import {onWatcherCleanup} from "vue";
import {useApi} from "~/composables/useApi";

interface ProgramsResponse {
  data: Program[];
  total: number;
  page: number;
  limit: number;
}

export function usePrograms() {
  const api = useApi();
  const search = ref("");
  const degreeType = ref<DegreeType | undefined>();
  const programs = ref<Program[]>([]);
  const total = ref(0);
  const loading = ref(false);
  const fetchError = ref<string | null>(null);

  watch(
    [search, degreeType],
    async () => {
      loading.value = true;
      fetchError.value = null;
      let stale = false;
      onWatcherCleanup(() => {
        stale = true;
      });
      try {
        const res = await api.get<ProgramsResponse>("/api/programs", {
          search: search.value || undefined,
          degreeType: degreeType.value,
          page: 1,
          limit: 20,
        });
        if (stale) return;
        programs.value = res.data ?? [];
        total.value = res.total ?? 0;
      } catch (err) {
        if (stale) return;
        fetchError.value =
          err instanceof Error ? err.message : "Failed to load programs.";
      } finally {
        if (!stale) loading.value = false;
      }
    },
    {immediate: true},
  );

  return {programs, total, loading, fetchError, search, degreeType};
}
