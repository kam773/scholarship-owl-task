<script setup lang="ts">
withDefaults(
  defineProps<{
    color: "blue" | "purple" | "amber" | "red" | "green" | "gray" | "yellow";
    variant?: "filled" | "ghost";
    rounded?: "sm" | "full";
  }>(),
  {variant: "filled", rounded: "full"},
);

const colorMap: Record<string, {filled: string; ghost: string}> = {
  blue: {filled: "bg-blue-100 text-blue-700", ghost: "text-blue-700"},
  purple: {filled: "bg-purple-100 text-purple-700", ghost: "text-purple-700"},
  amber: {filled: "bg-primary-100 text-primary-700", ghost: "text-primary-700"},
  red: {filled: "bg-red-100 text-red-700", ghost: "text-red-700"},
  green: {filled: "bg-green-100 text-green-700", ghost: "text-green-700"},
  gray: {filled: "bg-gray-100 text-gray-500", ghost: "text-gray-500"},
  yellow: {filled: "bg-yellow-100 text-yellow-700", ghost: "text-yellow-700"},
};
</script>

<template>
  <span
    class="inline-flex items-center text-xs font-medium px-2 py-0.5"
    :class="[
      colorMap[color][variant],
      rounded === 'full' ? 'rounded-full' : 'rounded',
    ]"
  >
    <slot />
  </span>
</template>
