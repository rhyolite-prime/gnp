export default defineNuxtConfig({
  compatibilityDate: '2024-04-03',
  devtools: { enabled: false },

  vite: {
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            // Keep ZRender out of the ECharts renderer chunk so each stays below Vite's warning threshold.
            if (id.includes('/node_modules/.pnpm/zrender@')) return 'zrender';
            if (
              id.includes('/node_modules/.pnpm/vue@') ||
              id.includes('/node_modules/.pnpm/@vue+') ||
              id.includes('/node_modules/.pnpm/vue-router@')
            ) return 'vue-vendor';
          },
        },
      },
    },
    server: {
      allowedHosts: true,
    },
    optimizeDeps: {
      entries: [
        'app.vue',
        'layouts/**/*.vue',
        'pages/**/*.vue',
        'components/**/*.vue',
      ],
      include: [
        '@azure/msal-browser',
        '@headlessui/vue',
        '@heroicons/vue/24/outline',
        '@heroicons/vue/24/solid',
        '@vuepic/vue-datepicker',
        'dayjs',
        'echarts',
        'jspdf',
        'lodash',
        'lodash-es',
        'lucide-vue-next',
        'numeral',
        'uuid',
        'v-money3',
        'vue-countup-v3',
        'vue-multiselect',
        'vue3-toastify',
        'xlsx',
      ],
    },
    plugins: [
      {
        name: 'gnp-prevent-ws-reload-loop',
        enforce: 'post',
        transform(code: string, id: string) {
          if (id.includes('vite/dist/client/client.mjs')) {
            return code.replace(
              /await waitForSuccessfulPing\([^)]+\);\s*location\.reload\(\);/g,
              'return;'
            );
          }
        },
      },
    ],
  },
  
  modules: ['@nuxtjs/tailwindcss', '@pinia/nuxt', '@vite-pwa/nuxt'],
  
  app: {
    head: {
      title: 'Graphic NewsPlus - Digital News Platform',
      htmlAttrs: { lang: 'en' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Ghana\'s leading digital news platform providing access to trusted newspapers, magazines, and breaking news.' },
        { name: 'theme-color', content: '#ffffff' }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&display=swap' },
        { rel: 'icon', href: '/favicon-mag.png', type: 'image/png' },
        { rel: 'apple-touch-icon', href: '/pwa-icons/apple-touch-icon-180x180.png' }
      ],
      script: [
         
        {
        async: true,
        innerHTML: `(function(c,l,a,r,i,t,y){         c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};         t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);     })(window, document, "clarity", "script", "xdvq8zsvi1");`,
        type: 'text/javascript',
        },
         
      ]
    }
  },

  pwa: {
    manifest: {
      name: 'Graphic NewsPlus',
      short_name: 'Graphic NewsPlus',
      description: 'Ghana\'s leading digital news platform providing access to trusted newspapers, magazines, and breaking news.',
      theme_color: '#ffffff',
      background_color: '#ffffff',
      display: 'standalone',
      orientation: 'portrait',
      scope: '/',
      start_url: '/',
      icons: [
        {
          src: '/pwa-icons/pwa-64x64.png',
          sizes: '64x64',
          type: 'image/png'
        },
        {
          src: '/pwa-icons/pwa-192x192.png',
          sizes: '192x192',
          type: 'image/png'
        },
        {
          src: '/pwa-icons/pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any'  
        },
        {
          src: '/pwa-icons/maskable-icon-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable'
        }
      ]
    },
    workbox: {
      navigateFallback: '/',
      globPatterns: ['**/*.{js,css,html,png,svg,ico}']
    },
    client: {
      installPrompt: true,
      periodicSyncForUpdates: 3600
    },
    devOptions: {
      enabled: false,
      suppressWarnings: true,
      navigateFallbackAllowlist: [/^\/$/],
      type: 'module'
    }
  },
  
  css: ['~/assets/css/main.css'],

  components: [
    {
      path: '~/components',
      pathPrefix: false,
    },
  ],

  imports: {
    dirs: ["services"],
  },
  typescript: {
    strict: true
  },
  runtimeConfig: {
    // Identity backend adapter; kept private and disabled until a registration API is configured.
    onboardingRegistrationUrl: process.env.NUXT_ONBOARDING_REGISTRATION_URL || '',
    public: {
      microsoftClientId: process.env.NUXT_MICROSOFT_CLIENT_ID || '',
      googleClientId: process.env.NUXT_GOOGLE_CLIENT_ID || '',
      //proxyApiBaseURL: "http://localhost:5034/api/v1/",
      proxyApiBaseURL: "https://api.graphicnewsplus.com/api/v1/",

      // ── Telemetry ─────────────────────────────────────────────────────────
      otelEndpoint:       process.env.NUXT_PUBLIC_OTEL_ENDPOINT       || 'http://localhost:4318',
      otelServiceName:    process.env.NUXT_PUBLIC_OTEL_SERVICE_NAME    || 'graphic-newsplus',
      otelServiceVersion: process.env.NUXT_PUBLIC_OTEL_SERVICE_VERSION || '1.0.0',
      otelSampleRate:     process.env.NUXT_PUBLIC_OTEL_SAMPLE_RATE     || '1.0',
      lokiEndpoint:       process.env.NUXT_PUBLIC_LOKI_ENDPOINT        || 'http://localhost:3100',
    },
    googleClientSecret: process.env.NUXT_GOOGLE_CLIENT_SECRET || '',
    
  },

  '@nuxtjs/tailwindcss': {
    configPath: '~/tailwind.config.js'
  }
})