<script setup lang="ts">
import {pluralize} from "~/utils/string";

const props = defineProps<{score: number; completed: number; total: number}>();

const RADIUS = 45;
const circumference = 2 * Math.PI * RADIUS;

const pct = computed(() => Math.round(props.score * 100));
const strokeDash = computed(() => (pct.value / 100) * circumference);

const colorClass = computed(() => {
  if (pct.value >= 80) return "text-green-600";
  if (pct.value >= 50) return "text-yellow-600";
  return "text-red-600";
});
</script>

<template>
  <div
    class="bg-white rounded-xl border border-gray-200 p-6 flex flex-col items-center gap-4"
  >
    <h2 class="text-sm font-semibold text-gray-500 uppercase tracking-wide">
      Readiness Score
    </h2>

    <div class="relative w-32 h-32" :class="colorClass">
      <svg
        viewBox="0 0 100 100"
        class="w-full h-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="50"
          cy="50"
          :r="RADIUS"
          fill="none"
          stroke="#e5e7eb"
          stroke-width="10"
        />
        <circle
          cx="50"
          cy="50"
          :r="RADIUS"
          fill="none"
          stroke="currentColor"
          stroke-width="10"
          stroke-linecap="round"
          :stroke-dasharray="`${strokeDash} ${circumference}`"
          class="transition-all duration-500"
        />
      </svg>
      <div class="absolute inset-0 flex items-center justify-center">
        <span class="text-3xl font-bold">{{ pct }}%</span>
      </div>
    </div>

    <p class="text-sm text-gray-600">
      {{ completed }} of {{ total }}
      {{ pluralize(total, "required item") }} complete
    </p>
  </div>
</template>
