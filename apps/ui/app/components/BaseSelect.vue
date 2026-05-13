<script setup lang="ts">
defineOptions({inheritAttrs: false});

defineProps<{
  label?: string;
  error?: string;
}>();

const model = defineModel<string>();
const id = useId();
</script>

<template>
  <div>
    <label
      v-if="label"
      :for="id"
      class="block text-sm font-medium text-gray-700 mb-1"
    >
      {{ label }}
    </label>
    <select
      :id="id"
      v-bind="$attrs"
      v-model="model"
      :aria-describedby="error ? `${id}-error` : undefined"
      class="w-full bg-[#eef0f6] border border-transparent rounded-lg px-4 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-colors appearance-none"
      :class="error ? 'border-red-400 bg-red-50' : ''"
    >
      <slot />
    </select>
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
