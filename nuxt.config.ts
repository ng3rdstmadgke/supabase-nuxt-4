// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxtjs/supabase'],
  css: ['@/assets/main.css'],
  supabase: {
    // Options: https://supabase.nuxtjs.org/getting-started/introduction#options
    // url: process.env.SUPABASE_URL,
    // key: process.env.SUPABASE_KEY,
  },
})
