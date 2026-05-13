<script setup lang="ts">
import type {ChecklistItem, Program, Requirement} from "@repo/types";
import {formatDateShort} from "~/utils/date";

const props = defineProps<{
  items: ChecklistItem[];
  program: Program;
}>();

const emit = defineEmits<{
  toggle: [item: ChecklistItem];
  saveNotes: [item: ChecklistItem, notes: string];
}>();

const grouped = computed(() => {
  const reqMap = new Map(props.program.requirements.map((r) => [r.id, r]));
  const groups: Record<string, {req: Requirement; item: ChecklistItem}[]> = {};

  for (const item of props.items) {
    const req = reqMap.get(item.requirementId);
    if (!req) continue;
    const group = (groups[req.type] ??= []);
    group.push({req, item});
  }
  return groups;
});

const typeLabels: Record<string, string> = {
  document: "Documents",
  test: "Test Scores",
  essay: "Essays",
  letter: "Letters of Recommendation",
  interview: "Interview",
};

const statusColor: Record<
  ChecklistItem["status"],
  "green" | "yellow" | "gray"
> = {
  complete: "green",
  in_progress: "yellow",
  pending: "gray",
};

const notesDraft = reactive<Record<string, string | undefined>>({});

function getNote(item: ChecklistItem): string {
  return notesDraft[item.id] ?? item.notes ?? "";
}

function onNoteChange(item: ChecklistItem, val: string) {
  notesDraft[item.id] = val;
}

function onNoteBlur(item: ChecklistItem) {
  if (notesDraft[item.id] !== undefined) {
    emit("saveNotes", item, notesDraft[item.id]!);
  }
}
</script>

<template>
  <div class="space-y-6">
    <div
      v-for="(entries, type) in grouped"
      :key="type"
      class="bg-white rounded-xl border border-gray-200 overflow-hidden"
    >
      <div class="px-5 py-3 bg-gray-50 border-b border-gray-200">
        <h3 class="text-sm font-semibold text-gray-700">
          {{ typeLabels[type] ?? type }}
        </h3>
      </div>
      <ul class="divide-y divide-gray-100">
        <li v-for="{req, item} in entries" :key="item.id" class="px-5 py-4">
          <div class="flex items-start gap-4">
            <BaseButton
              variant="unstyled"
              class="mt-0.5 w-5 h-5 shrink-0 rounded border-2 flex items-center justify-center"
              :class="
                item.status === 'complete'
                  ? 'bg-primary-600 border-primary-600'
                  : 'border-gray-400 hover:border-primary-500'
              "
              :aria-label="`Toggle ${req.title}`"
              @click="emit('toggle', item)"
            >
              <svg
                v-if="item.status === 'complete'"
                class="w-3 h-3 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="3"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </BaseButton>

            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span
                  class="text-sm font-medium"
                  :class="
                    item.status === 'complete'
                      ? 'line-through text-gray-400'
                      : 'text-gray-900'
                  "
                  >{{ req.title }}</span
                >
                <BaseBadge v-if="req.required" color="red" rounded="sm"
                  >required</BaseBadge
                >
                <BaseBadge v-else color="gray" rounded="sm">optional</BaseBadge>
                <BaseBadge :color="statusColor[item.status]" rounded="sm">
                  {{ item.status.replace("_", " ") }}
                </BaseBadge>
              </div>

              <p class="text-xs text-gray-500 mt-0.5">{{ req.description }}</p>
              <p class="text-xs text-gray-400 mt-1">
                Due: {{ formatDateShort(item.dueDate) }}
              </p>

              <BaseTextarea
                class="mt-2"
                :model-value="getNote(item)"
                :aria-label="`Notes for ${req.title}`"
                placeholder="Add notes…"
                :rows="2"
                @input="
                  onNoteChange(
                    item,
                    ($event.target as HTMLTextAreaElement).value,
                  )
                "
                @blur="onNoteBlur(item)"
              />
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>
