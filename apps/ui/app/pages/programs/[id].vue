<script setup lang="ts">
import type {DegreeType, Program} from "@repo/types";

const degreeBadgeColor: Record<
  DegreeType,
  "blue" | "purple" | "amber" | "red"
> = {
  MSc: "blue",
  MBA: "purple",
  JD: "amber",
  MD: "red",
};
import {useApi} from "~/composables/useApi";
import {useProfileId} from "~/composables/useProfileId";
import {formatDate} from "~/utils/date";

const route = useRoute();
const router = useRouter();
const api = useApi();
const profileId = useProfileId();

const programId = route.params.id as string;

const {
  data: program,
  error,
  pending,
} = await useAsyncData<Program>(`program-${programId}`, () =>
  api.get<Program>(`/api/programs/${programId}`),
);

useHead(
  computed(() => ({
    title: program.value
      ? `${program.value.name} | Admissions Ready`
      : "Program | Admissions Ready",
  })),
);

const typeLabels: Record<string, string> = {
  document: "Documents",
  test: "Test Scores",
  essay: "Essays",
  letter: "Letters of Recommendation",
  interview: "Interview",
};

const grouped = computed(() => {
  if (!program.value) return {};
  return program.value.requirements.reduce<
    Record<string, typeof program.value.requirements>
  >((acc, req) => {
    (acc[req.type] ??= []).push(req);
    return acc;
  }, {});
});

const loading = ref(false);
const selectError = ref<string | null>(null);

async function selectProgram() {
  if (!profileId.value) {
    await router.push("/");
    return;
  }
  loading.value = true;
  selectError.value = null;
  try {
    await api.post("/api/checklist", {profileId: profileId.value, programId});
    await router.push(`/dashboard/${profileId.value}/${programId}`);
  } catch (err) {
    selectError.value =
      err instanceof Error ? err.message : "Failed to select program.";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div>
    <BaseBreadcrumb
      :items="[
        {label: 'Programs', to: '/programs'},
        {label: program?.name ?? 'Program'},
      ]"
      class="mb-6"
    />

    <div
      v-if="error"
      role="alert"
      class="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      Failed to load program.
    </div>

    <div v-else-if="pending" class="mt-6 animate-pulse space-y-4">
      <div class="h-8 bg-gray-200 rounded w-1/2"></div>
      <div class="h-4 bg-gray-200 rounded w-1/3"></div>
    </div>

    <template v-else-if="program">
      <div class="mt-4 mb-8 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <h1 class="text-3xl font-bold text-gray-900">{{ program.name }}</h1>
            <BaseBadge :color="degreeBadgeColor[program.degreeType]">
              {{ program.degreeType }}
            </BaseBadge>
          </div>
          <p class="text-gray-500 text-sm">{{ program.university }}</p>
          <p class="text-gray-500 text-sm mt-1">
            Application deadline:
            <span class="font-medium text-gray-700">{{
              formatDate(program.applicationDeadline)
            }}</span>
          </p>
        </div>

        <div class="flex flex-col items-end gap-2">
          <BaseButton :disabled="loading" @click="selectProgram">
            {{ loading ? "Setting up…" : "Select This Program" }}
          </BaseButton>
          <p v-if="selectError" role="alert" class="text-xs text-red-600">
            {{ selectError }}
          </p>
        </div>
      </div>

      <div class="space-y-6">
        <div
          v-for="(reqs, type) in grouped"
          :key="type"
          class="bg-white rounded-xl border border-gray-200 overflow-hidden"
        >
          <div
            class="px-5 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between"
          >
            <h2 class="text-sm font-semibold text-gray-700">
              {{ typeLabels[type] ?? type }}
            </h2>
            <span class="text-xs text-gray-400"
              >{{ reqs.length }} item{{ reqs.length === 1 ? "" : "s" }}</span
            >
          </div>
          <ul class="divide-y divide-gray-100">
            <li
              v-for="req in reqs"
              :key="req.id"
              class="px-5 py-4 flex items-start gap-3"
            >
              <span
                class="mt-0.5 shrink-0 text-xs font-medium px-2 py-0.5 rounded-full"
                :class="
                  req.required
                    ? 'bg-primary-100 text-primary-700'
                    : 'bg-gray-100 text-gray-500'
                "
              >
                {{ req.required ? "Required" : "Optional" }}
              </span>
              <div>
                <p class="text-sm font-medium text-gray-900">{{ req.title }}</p>
                <p class="text-xs text-gray-500 mt-0.5">
                  {{ req.description }}
                </p>
                <p class="text-xs text-gray-400 mt-1">
                  Due {{ req.dueOffsetDays }} days before deadline
                </p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </template>
  </div>
</template>
