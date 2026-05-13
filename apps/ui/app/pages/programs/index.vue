<script setup lang="ts">
import ProgramFilters from '~/features/programs/components/ProgramFilters.vue'
import ProgramCard from '~/features/programs/components/ProgramCard.vue'
import { usePrograms } from '~/features/programs/composables/usePrograms'

const { programs, loading, fetchError, search, degreeType } = usePrograms()

useHead({ title: 'Program Catalog | Admissions Ready' })
</script>

<template>
  <div>
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-gray-900">Program Catalog</h1>
      <p class="mt-2 text-gray-600">Browse programs and select one to generate your readiness checklist.</p>
    </div>

    <div class="mb-6">
      <ProgramFilters v-model:search="search" v-model:degree-type="degreeType" />
    </div>

    <div
      v-if="fetchError"
      role="alert"
      class="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      {{ fetchError }}
    </div>

    <div v-else-if="loading" role="status" aria-label="Loading programs" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div v-for="i in 4" :key="i" aria-hidden="true" class="bg-white rounded-xl border border-gray-200 p-6 animate-pulse h-48"></div>
    </div>

    <div v-else-if="!programs.length" class="text-center py-16 text-gray-500">
      No programs found. Try a different search.
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <ProgramCard
        v-for="program in programs"
        :key="program.id"
        :program="program"
      />
    </div>
  </div>
</template>
