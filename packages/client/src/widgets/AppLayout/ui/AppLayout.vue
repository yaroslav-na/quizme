<script setup lang="ts">
import { useRouter } from 'vue-router'
import { UserButton, useAuth } from '@clerk/vue'

const router = useRouter()
const { isSignedIn } = useAuth()
</script>

<template>
  <div class="min-h-screen bg-[#f7f7f6] flex flex-col font-sans antialiased text-[#0a0a0a] text-sm leading-snug" style="font-family:'Helvetica Neue',Helvetica,Arial,system-ui,sans-serif">

    <!-- Header -->
    <header class="sticky top-0 z-10 bg-white border-b border-[#e6e6e3] shrink-0">
      <div class="flex items-center justify-between px-4 py-3.5 sm:px-6 md:px-10 md:py-4.5 max-w-7xl min-w-xs mx-auto w-full">
        <button
          class="flex items-center gap-2.5 font-semibold text-base tracking-tight text-[#0a0a0a] hover:opacity-80 transition-opacity"
          @click="router.push('/')"
        >
          <span class="w-5.5 h-5.5 border border-[#0a0a0a] rounded-lg grid place-items-center bg-white shrink-0">
            <span class="w-2 h-2 bg-[#0a0a0a] rounded-[1px] block" />
          </span>
          quizme
        </button>

        <div class="flex items-center gap-3">
          <UserButton v-if="isSignedIn" />
        </div>
      </div>
    </header>

    <!-- Page content -->
    <main class="flex-1 flex flex-col max-w-7xl min-w-xs mx-auto w-full">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="bg-white border-t border-[#e6e6e3] text-[#71717a] text-[12.5px]">
      <div class="flex flex-wrap items-center justify-between gap-y-1 px-4 py-3.5 sm:px-6 md:px-10 md:py-4.5 max-w-7xl min-w-xs mx-auto w-full">
        <span>© 2026 quizme</span>
        <div class="flex gap-5.5">
          <a href="#" class="hover:text-[#0a0a0a] transition-colors">Help</a>
          <a href="#" class="hover:text-[#0a0a0a] transition-colors">Privacy</a>
          <a href="#" class="hover:text-[#0a0a0a] transition-colors">Terms</a>
        </div>
      </div>
    </footer>

  </div>
</template>
