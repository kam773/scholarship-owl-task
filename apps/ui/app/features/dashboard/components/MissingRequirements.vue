<script setup lang="ts">
import type {Requirement} from "@repo/types";

const props = defineProps<{missing: Requirement[]}>();

const typeIcon: Record<string, string> = {
  document: "📄",
  test: "📝",
  essay: "✍️",
  letter: "✉️",
  interview: "🎙️",
};
</script>

<template>
  <div
    v-if="missing.length > 0"
    class="bg-white rounded-xl border border-gray-200 p-5"
  >
    <h2
      class="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3"
    >
      Still needed
    </h2>
    <ul class="space-y-2">
      <li
        v-for="req in missing"
        :key="req.id"
        class="flex items-start gap-2 text-sm text-gray-700"
      >
        <span class="mt-px shrink-0 select-none">{{
          typeIcon[req.type] ?? "•"
        }}</span>
        <span>{{ req.title }}</span>
      </li>
    </ul>
    <p class="mt-3 text-xs text-gray-400">
      {{ missing.length }} required
      {{ missing.length === 1 ? "item" : "items" }} remaining
    </p>
  </div>
</template>
