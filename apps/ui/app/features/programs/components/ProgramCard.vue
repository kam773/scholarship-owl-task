<script setup lang="ts">
import type {DegreeType, Program} from "@repo/types";
import {formatDate} from "~/utils/date";

const props = defineProps<{program: Program}>();

const degreeColor: Record<DegreeType, "blue" | "purple" | "amber" | "red"> = {
  MSc: "blue",
  MBA: "purple",
  JD: "amber",
  MD: "red",
};

const requiredCount = computed(
  () => props.program.requirements.filter((r) => r.required).length,
);
</script>

<template>
  <article
    class="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow flex flex-col gap-4"
  >
    <div class="flex items-start justify-between gap-3">
      <h3 class="font-semibold text-gray-900">{{ program.name }}</h3>
      <BaseBadge :color="degreeColor[program.degreeType]">{{
        program.degreeType
      }}</BaseBadge>
    </div>

    <p class="text-xs text-gray-400">{{ program.university }}</p>

    <div class="text-sm text-gray-500">
      <span>Deadline: </span>
      <span class="font-medium text-gray-700">{{
        formatDate(program.applicationDeadline)
      }}</span>
    </div>

    <div class="text-sm text-gray-500">
      {{ program.requirements.length }} requirements ·
      {{ requiredCount }} required
    </div>

    <NuxtLink
      :to="`/programs/${program.id}`"
      class="mt-auto inline-flex items-center justify-center w-full rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
    >
      View Details
    </NuxtLink>
  </article>
</template>
