<script setup lang="ts">
import ReadinessScore from '~/features/dashboard/components/ReadinessScore.vue'
import MissingRequirements from '~/features/dashboard/components/MissingRequirements.vue'
import ChecklistGroup from '~/features/dashboard/components/ChecklistGroup.vue'
import TimelineView from '~/features/dashboard/components/TimelineView.vue'
import ReminderBanner from '~/features/dashboard/components/ReminderBanner.vue'
import { useReadiness } from '~/features/dashboard/composables/useReadiness'
import { formatDate } from '~/utils/date'

const route = useRoute()
const profileId = route.params.profileId as string
const programId = route.params.programId as string

const { program, items, loading, loadError, score, timeline, readiness, missing, toggleItem, saveNotes } = useReadiness(profileId, programId)

const checklist = computed(() => program.value && items.value.length ? { program: program.value, items: items.value } : null)

useHead(computed(() => ({ title: program.value ? `${program.value.name} | Admissions Ready` : 'Dashboard | Admissions Ready' })))
</script>

<template>
  <div>
    <div class="mb-6">
      <BaseBreadcrumb
        :items="[
          { label: 'Programs', to: '/programs' },
          { label: program?.name ?? 'Program', to: program ? `/programs/${programId}` : undefined },
          { label: 'My Checklist' },
        ]"
        class="mb-3"
      />
      <h1 class="text-2xl font-bold text-gray-900">{{ program?.name }}</h1>
      <p class="text-sm text-gray-500 mt-1">
        Application deadline:
        {{ program ? formatDate(program.applicationDeadline) : '' }}
      </p>
    </div>

    <div
      v-if="loadError"
      role="alert"
      class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      {{ loadError }}
    </div>

    <div v-else-if="loading" role="status" class="flex items-center justify-center py-16 text-gray-400">
      Loading your checklist…
    </div>

    <template v-else>
      <ReminderBanner :events="timeline" class="mb-6" />

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-6">
          <ChecklistGroup
            v-if="checklist"
            :items="checklist.items"
            :program="checklist.program"
            @toggle="toggleItem"
            @save-notes="saveNotes"
          />
        </div>
        <div class="space-y-6">
          <ReadinessScore
            :score="score"
            :completed="readiness?.completedCount ?? 0"
            :total="readiness?.totalRequired ?? 0"
          />
          <MissingRequirements :missing="missing" />
          <TimelineView :events="timeline" />
        </div>
      </div>
    </template>
  </div>
</template>
