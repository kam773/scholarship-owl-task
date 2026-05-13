<script setup lang="ts">
defineOptions({inheritAttrs: false});

const props = withDefaults(
  defineProps<{
    label?: string;
    type?: string;
    placeholder?: string;
    error?: string;
    compact?: boolean;
  }>(),
  {type: "text"},
);

const model = defineModel<string | number | undefined>();
const id = useId();

function onInput(e: Event) {
  const val = (e.target as HTMLInputElement).value;
  model.value =
    props.type === "number" ? (val === "" ? undefined : Number(val)) : val;
}
</script>

<template>
  <div>
    <label
      v-if="label"
      :for="id"
      class="block mb-1"
      :class="
        compact ? 'text-xs text-gray-500' : 'text-sm font-medium text-gray-700'
      "
    >
      {{ label }}
    </label>
    <input
      :id="id"
      v-bind="$attrs"
      :value="model"
      :type="type"
      :placeholder="placeholder"
      :aria-describedby="error ? `${id}-error` : undefined"
      class="w-full bg-[#eef0f6] border border-transparent rounded-lg px-4 py-2.5 text-sm text-ink placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-colors"
      :class="error ? 'border-red-400 bg-red-50' : ''"
      @input="onInput"
    />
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
