<script setup lang="ts">
defineOptions({inheritAttrs: false});

withDefaults(
  defineProps<{
    placeholder?: string;
    rows?: number;
    error?: string;
  }>(),
  {rows: 3},
);

const model = defineModel<string>();
const id = useId();
</script>

<template>
  <div>
    <textarea
      :id="id"
      v-bind="$attrs"
      v-model="model"
      :placeholder="placeholder"
      :rows="rows"
      :aria-describedby="error ? `${id}-error` : undefined"
      class="w-full text-xs bg-[#eef0f6] border border-transparent rounded-lg px-3 py-2 text-ink placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-primary-400 focus:bg-white transition-colors resize-none"
      :class="error ? 'border-red-400 bg-red-50' : ''"
    ></textarea>
    <p
      v-if="error"
      :id="`${id}-error`"
      role="alert"
      class="mt-1 text-xs text-red-600"
    >
      {{ error }}
    </p>
  </div>
</template>
