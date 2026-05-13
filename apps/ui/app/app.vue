<script setup lang="ts">
const profileId = useProfileId()
const route = useRoute()
const isOnboarding = computed(() => route.path === '/')
</script>

<template>
  <div class="min-h-screen">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-600 focus:shadow-md focus:ring-2 focus:ring-primary-500"
    >
      Skip to main content
    </a>

    <header class="bg-nav-dark px-6 py-4">
      <div class="max-w-6xl mx-auto flex items-center justify-between gap-8">
        <div class="flex items-center gap-8">
          <NuxtLink to="/" class="text-xl font-bold text-white">
            <span class="font-extrabold">Scholarship</span><span class="font-light text-primary-400">Owl</span>
          </NuxtLink>
          <nav aria-label="Main navigation" class="flex gap-6 text-sm text-gray-300">
            <NuxtLink to="/programs" class="hover:text-white transition-colors">Programs</NuxtLink>
          </nav>
        </div>

        <div v-if="profileId && !isOnboarding" class="flex items-center gap-4 text-sm">
          <NuxtLink
            to="/profile"
            class="text-gray-300 hover:text-white transition-colors flex items-center gap-1.5"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
            Edit Profile
          </NuxtLink>
        </div>
      </div>
    </header>

    <main id="main-content" class="max-w-6xl mx-auto px-6 py-8">
      <NuxtPage />
    </main>
  </div>
</template>
