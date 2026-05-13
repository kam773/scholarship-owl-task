<script setup lang="ts">
import type {StudentProfile} from "@repo/types";
import {useProfile} from "../composables/useProfile";

const props = withDefaults(
  defineProps<{
    editId?: string;
    initial?: StudentProfile;
  }>(),
  {editId: undefined, initial: undefined},
);

const {form, errors, testScoreErrors, submitting, submitError, isEdit, submit} =
  useProfile({
    editId: props.editId,
    initial: props.initial,
  });

const educationOptions = [
  {value: "high_school", label: "High School"},
  {value: "bachelors", label: "Bachelor's Degree"},
  {value: "masters", label: "Master's Degree"},
];

function generateTermOptions(): string[] {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const terms: string[] = [];

  let y = year;
  let startFall = month >= 7;
  for (let i = 0; i < 6; i++) {
    if (startFall) {
      terms.push(`Fall ${y}`);
      terms.push(`Spring ${y + 1}`);
      y++;
    } else {
      terms.push(`Spring ${y}`);
      terms.push(`Fall ${y}`);
    }
    startFall = true;
  }
  return [...new Set(terms)].slice(0, 6);
}

const termOptions = generateTermOptions();

const submitLabel = computed(() => {
  if (submitting.value) return isEdit ? "Saving…" : "Creating profile…";
  return isEdit ? "Save Changes" : "Create Profile & Browse Programs";
});
</script>

<template>
  <form class="space-y-6" novalidate @submit.prevent="submit">
    <div
      v-if="submitError"
      role="alert"
      class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      {{ submitError }}
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <BaseInput
        v-model="form.name"
        label="Full Name"
        placeholder="Jane Smith"
        :error="errors.name"
      />
      <BaseInput
        v-model="form.email"
        label="Email Address"
        type="email"
        placeholder="jane@example.com"
        :error="errors.email"
      />
      <BaseSelect v-model="form.educationLevel" label="Education Level">
        <option
          v-for="opt in educationOptions"
          :key="opt.value"
          :value="opt.value"
        >
          {{ opt.label }}
        </option>
      </BaseSelect>
      <BaseInput
        v-model="form.gpa"
        label="GPA (0.0 – 4.0)"
        type="number"
        step="0.1"
        min="0"
        max="4"
        :error="errors.gpa"
      />
      <BaseSelect
        v-model="form.targetTerm"
        label="Target Term"
        :error="errors.targetTerm"
      >
        <option value="">Select a term</option>
        <option v-for="t in termOptions" :key="t" :value="t">{{ t }}</option>
      </BaseSelect>
    </div>

    <div>
      <p class="text-sm font-medium text-gray-700 mb-3">
        Test Scores <span class="font-normal text-gray-500">(optional)</span>
      </p>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <BaseInput
          v-model="form.testScores.sat"
          label="SAT"
          type="number"
          placeholder="400–1600"
          compact
          :error="testScoreErrors.sat"
        />
        <BaseInput
          v-model="form.testScores.gre"
          label="GRE"
          type="number"
          placeholder="260–340"
          compact
          :error="testScoreErrors.gre"
        />
        <BaseInput
          v-model="form.testScores.gmat"
          label="GMAT"
          type="number"
          placeholder="200–800"
          compact
          :error="testScoreErrors.gmat"
        />
        <BaseInput
          v-model="form.testScores.toefl"
          label="TOEFL"
          type="number"
          placeholder="0–120"
          compact
          :error="testScoreErrors.toefl"
        />
      </div>
    </div>

    <BaseButton type="submit" block :disabled="submitting">
      {{ submitLabel }}
    </BaseButton>
  </form>
</template>
