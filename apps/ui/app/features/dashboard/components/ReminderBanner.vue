<script setup lang="ts">
import type {TimelineEvent} from "@repo/types";
import {formatDateShort} from "~/utils/date";
import {pluralize} from "~/utils/string";

const props = defineProps<{events: TimelineEvent[]}>();

const overdue = computed(() =>
  props.events.filter((e) => e.status === "overdue"),
);
const dueSoon = computed(() =>
  props.events.filter((e) => e.status === "due_soon"),
);

const hasAlerts = computed(
  () => overdue.value.length > 0 || dueSoon.value.length > 0,
);
</script>

<template>
  <div v-if="hasAlerts" class="space-y-3">
    <div
      v-if="overdue.length"
      role="alert"
      class="rounded-xl border border-red-200 bg-red-50 px-5 py-4"
    >
      <p
        class="text-sm font-semibold text-red-700 flex items-center gap-2 mb-2"
      >
        <svg
          class="w-4 h-4 shrink-0"
          fill="currentColor"
          viewBox="0 0 20 20"
          aria-hidden="true"
        >
          <path
            fill-rule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
            clip-rule="evenodd"
          />
        </svg>
        {{ overdue.length }} overdue {{ pluralize(overdue.length, "item") }} —
        action required
      </p>
      <ul class="space-y-1">
        <li
          v-for="event in overdue"
          :key="event.id"
          class="flex items-center justify-between text-sm text-red-700"
        >
          <span>{{ event.title }}</span>
          <span class="text-xs text-red-500 font-medium">{{
            formatDateShort(event.date)
          }}</span>
        </li>
      </ul>
    </div>

    <div
      v-if="dueSoon.length"
      role="status"
      class="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4"
    >
      <p
        class="text-sm font-semibold text-amber-700 flex items-center gap-2 mb-2"
      >
        <svg
          class="w-4 h-4 shrink-0"
          fill="currentColor"
          viewBox="0 0 20 20"
          aria-hidden="true"
        >
          <path
            fill-rule="evenodd"
            d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z"
            clip-rule="evenodd"
          />
        </svg>
        {{ dueSoon.length }} {{ pluralize(dueSoon.length, "item") }} due
        within 14 days
      </p>
      <ul class="space-y-1">
        <li
          v-for="event in dueSoon"
          :key="event.id"
          class="flex items-center justify-between text-sm text-amber-700"
        >
          <span>{{ event.title }}</span>
          <span class="text-xs text-amber-600 font-medium">{{
            formatDateShort(event.date)
          }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>
