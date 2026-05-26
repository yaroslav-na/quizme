<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ROUTES } from '@/shared/config/routes'
import type { Mode, Phase } from '../types/takeQuizTypes'

const props = defineProps<{
  phase: Phase
  mode: Mode
}>()

const emit = defineEmits<{
  'update:mode': [value: Mode]
}>()

const router = useRouter()
</script>

<template>
  <header class="sticky top-0 z-10 flex items-center justify-between px-4 py-3.5 sm:px-6 md:px-10 md:py-4.5 bg-white border-b border-[#e6e6e3]">
    <button
      class="flex items-center gap-2.5 font-semibold text-base tracking-tight"
      @click="router.push(ROUTES.home())"
    >
      <span class="w-[22px] h-[22px] border border-[#0a0a0a] rounded-[4px] grid place-items-center bg-white">
        <span class="w-2 h-2 bg-[#0a0a0a] rounded-[1px] block" />
      </span>
      quizme
    </button>

    <!-- Mode tabs — visible on intro only -->
    <div
      v-if="phase === 'intro'"
      class="flex border border-[#e6e6e3] rounded-[6px] overflow-hidden bg-[#f7f7f6]"
    >
      <button
        v-for="m in (['forms', 'slides'] as const)"
        :key="m"
        class="px-4 py-1.5 text-[13px] font-medium capitalize transition-colors cursor-pointer border-0"
        :class="
          mode === m
            ? 'bg-white text-[#0a0a0a] shadow-sm'
            : 'bg-transparent text-[#71717a] hover:text-[#0a0a0a]'
        "
        @click="emit('update:mode', m)"
      >
        {{ m === 'forms' ? 'Form' : 'Slides' }}
      </button>
    </div>
  </header>
</template>
