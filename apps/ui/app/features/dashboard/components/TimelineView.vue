<script setup lang="ts">
import type {TimelineEvent, TimelineStatus} from "@repo/types";
import {formatDate} from "~/utils/date";

withDefaults(defineProps<{events: TimelineEvent[]}>(), {events: () => []});

const statusConfig: Record<
  TimelineStatus,
  {label: string; dot: string; color: "blue" | "amber" | "red" | "green"}
> = {
  upcoming: {label: "Upcoming", dot: "bg-blue-400", color: "blue"},
  due_soon: {label: "Due Soon", dot: "bg-amber-400", color: "amber"},
  overdue: {label: "Overdue", dot: "bg-red-500", color: "red"},
  done: {label: "Done", dot: "bg-green-400", color: "green"},
};
</script>

<template>
  <div class="bg-white rounded-xl border border-gray-200 p-5">
    <h2
      class="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4"
    >
      Timeline
    </h2>

    <p v-if="events.length === 0" class="text-sm text-gray-400">
      No timeline events yet.
    </p>

    <ol v-else class="relative border-l border-gray-200 space-y-6 ml-2">
      <li v-for="event in events" :key="event.id" class="ml-4">
        <span
          aria-hidden="true"
          class="absolute -left-1.5 w-3 h-3 rounded-full border-2 border-white"
          :class="statusConfig[event.status].dot"
        ></span>
        <div class="flex items-start gap-3">
          <div class="flex-1">
            <p class="text-sm font-medium text-gray-900">{{ event.title }}</p>
            <p class="text-xs text-gray-500">{{ formatDate(event.date) }}</p>
          </div>
          <BaseBadge :color="statusConfig[event.status].color">
            {{ statusConfig[event.status].label }}
          </BaseBadge>
        </div>
      </li>
    </ol>
  </div>
</template>
