<script setup lang="ts">
import ProfileForm from "~/features/onboarding/components/ProfileForm.vue";

useHead({title: "Create Your Profile | Admissions Ready"});
</script>

<template>
  <div class="max-w-2xl mx-auto">
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900">Create Your Profile</h1>
      <p class="mt-2 text-gray-600">
        Tell us about yourself so we can build your personalized admissions
        checklist.
      </p>
    </div>
    <div class="bg-white rounded-xl border border-gray-200 p-8">
      <ProfileForm />
    </div>
  </div>
</template>
