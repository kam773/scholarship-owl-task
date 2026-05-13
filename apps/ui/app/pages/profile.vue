<script setup lang="ts">
import type {StudentProfile} from "@repo/types";
import {useApi} from "~/composables/useApi";
import ProfileForm from "~/features/onboarding/components/ProfileForm.vue";

const profileId = useProfileId();
const editProfileId = computed(() => profileId.value ?? undefined);
const router = useRouter();

if (!profileId.value) {
  await router.push("/");
}

const api = useApi();

const {
  data: profile,
  error,
  pending,
} = await useAsyncData<StudentProfile>(`profile-${profileId.value}`, () =>
  api.get<StudentProfile>(`/api/profiles/${profileId.value}`),
);

useHead({title: "Edit Profile | Admissions Ready"});
</script>

<template>
  <div class="max-w-2xl mx-auto">
    <div class="mb-6">
      <NuxtLink to="/programs" class="text-sm text-primary-600 hover:underline">
        ← Back to Programs
      </NuxtLink>
    </div>

    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900">Edit Profile</h1>
      <p class="mt-2 text-gray-600">
        Update your details to keep your admissions checklist accurate.
      </p>
    </div>

    <div
      v-if="error"
      role="alert"
      class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      Failed to load your profile. Please try refreshing.
    </div>

    <div
      v-else-if="pending"
      class="bg-white rounded-xl border border-gray-200 p-8 animate-pulse space-y-4"
    >
      <div class="h-6 bg-gray-200 rounded w-1/3"></div>
      <div class="h-10 bg-gray-200 rounded"></div>
      <div class="h-10 bg-gray-200 rounded"></div>
    </div>

    <div
      v-else-if="profile"
      class="bg-white rounded-xl border border-gray-200 p-8"
    >
      <ProfileForm :edit-id="editProfileId" :initial="profile" />
    </div>
  </div>
</template>
