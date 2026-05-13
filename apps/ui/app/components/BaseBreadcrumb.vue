<script setup lang="ts">
defineProps<{
  items: {label: string; to?: string}[];
}>();
</script>

<template>
  <nav aria-label="Breadcrumb">
    <ol class="flex items-center gap-1.5 text-sm flex-wrap">
      <li v-for="(item, i) in items" :key="i" class="flex items-center gap-1.5">
        <span v-if="i > 0" class="text-gray-300 select-none" aria-hidden="true"
          >/</span
        >

        <NuxtLink
          v-if="item.to"
          :to="item.to"
          class="text-primary-600 hover:text-primary-800 hover:underline transition-colors"
        >
          {{ item.label }}
        </NuxtLink>

        <span
          v-else
          class="text-gray-500 font-medium truncate max-w-[220px]"
          aria-current="page"
        >
          {{ item.label }}
        </span>
      </li>
    </ol>
  </nav>
</template>
