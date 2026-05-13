<script setup lang="ts">
import type {DegreeType} from "@repo/types";

const search = defineModel<string>("search", {default: ""});
const degreeType = defineModel<DegreeType | undefined>("degreeType");

const degrees: DegreeType[] = ["MSc", "MBA", "JD", "MD"];
</script>

<template>
  <div class="flex flex-wrap gap-3 items-center">
    <BaseInput
      v-model="search"
      type="search"
      placeholder="Search programs…"
      aria-label="Search programs"
      class="w-64"
    />
    <div role="group" aria-label="Filter by degree type" class="flex gap-2">
      <BaseButton
        size="sm"
        :variant="!degreeType ? 'primary' : 'outline'"
        :aria-pressed="!degreeType"
        @click="degreeType = undefined"
      >
        All
      </BaseButton>
      <BaseButton
        v-for="d in degrees"
        :key="d"
        size="sm"
        :variant="degreeType === d ? 'primary' : 'outline'"
        :aria-pressed="degreeType === d"
        @click="degreeType = d"
      >
        {{ d }}
      </BaseButton>
    </div>
  </div>
</template>
