<script setup lang="ts">
defineOptions({inheritAttrs: false});

const props = withDefaults(
  defineProps<{
    variant?: "primary" | "outline" | "unstyled";
    size?: "sm" | "md";
    block?: boolean;
    active?: boolean;
    type?: "button" | "submit" | "reset";
    disabled?: boolean;
  }>(),
  {variant: "primary", size: "md", type: "button"},
);

const classes = computed(() => {
  if (props.variant === "unstyled") {
    return "transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1 disabled:opacity-50";
  }

  const base =
    "rounded-lg font-semibold transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1";
  const size = props.size === "sm" ? "px-4 py-2 text-sm" : "px-5 py-3 text-sm";
  const width = props.block ? "w-full" : "";
  const look =
    props.variant === "primary" || props.active
      ? "bg-primary-600 text-white hover:bg-primary-700 shadow-sm"
      : "bg-white border border-gray-300 text-gray-700 hover:border-primary-500 hover:text-primary-600";

  return [base, size, width, look].filter(Boolean).join(" ");
});
</script>

<template>
  <button v-bind="$attrs" :type="type" :disabled="disabled" :class="classes">
    <slot />
  </button>
</template>
