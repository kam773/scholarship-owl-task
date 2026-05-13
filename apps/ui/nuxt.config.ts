export default defineNuxtConfig({
  srcDir: "app/",
  ssr: false,
  compatibilityDate: "2026-05-12",
  devtools: {enabled: true},
  experimental: {
    appManifest: false,
  },
  modules: ["@nuxtjs/tailwindcss"],
  runtimeConfig: {
    public: {
      apiBase: "http://localhost:3100",
    },
  },
  css: ["~/assets/css/main.css"],
  imports: {
    dirs: ["composables", "utils", "features/**/composables"],
  },
  typescript: {
    strict: true,
  },
});
