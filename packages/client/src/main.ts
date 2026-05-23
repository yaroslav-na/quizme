import '@/app/assets/main.css'
import { clerkPlugin } from '@clerk/vue'

import { createApp } from 'vue'
import App from './app/App.vue'
import router from './app/router'

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!PUBLISHABLE_KEY) {
  throw new Error('Add your Clerk Publishable Key to the .env file')
}

const app = createApp(App)

app.use(router)
app.use(clerkPlugin, { publishableKey: PUBLISHABLE_KEY })

app.mount('#app')
