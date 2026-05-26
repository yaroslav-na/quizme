<script setup lang="ts">
import { computed } from 'vue'
import { IconArrowRight, IconEye } from '@tabler/icons-vue'
import { Button } from '@/shared/components/ui/button'
import type { QuizDetail } from '@/entities/quiz'
import type { Mode } from '../types/takeQuizTypes'

const props = defineProps<{
  meta: QuizDetail
  questionCount: number
  mode: Mode
}>()

const emit = defineEmits<{ start: [] }>()

const estMinutes = computed(() => Math.max(2, Math.round(props.questionCount * 0.6)))
</script>

<template>
  <!-- Forms layout: left-aligned, scrollable -->
  <div v-if="mode === 'forms'" class="flex-1 flex flex-col">
    <main class="flex-1 px-4 py-6 sm:px-6 md:px-10 md:py-8 max-w-190 mx-auto w-full">
      <div class="max-w-145 mx-auto mt-8 sm:mt-12 md:mt-16 flex flex-col gap-4.5">
        <div class="text-[11px] tracking-[0.14em] uppercase text-[#71717a]">Quiz</div>
        <h1 class="text-[24px] sm:text-[28px] md:text-[36px] font-semibold tracking-tight m-0 leading-tight">{{ meta.title }}</h1>
        <p class="text-[15px] text-[#3f3f46] m-0 leading-relaxed">{{ meta.description }}</p>
        <div class="flex gap-[22px] items-center text-[12.5px] text-[#71717a]">
          <span>{{ questionCount }} questions</span>
          <span class="w-[3px] h-[3px] rounded-full bg-[#e6e6e3] inline-block" />
          <span>≈ {{ estMinutes }} min</span>
          <span class="w-[3px] h-[3px] rounded-full bg-[#e6e6e3] inline-block" />
          <span>Self-paced</span>
        </div>

        <div
          v-if="meta.showOthersAttempts"
          class="grid grid-cols-[18px_1fr] gap-3 items-start px-4 py-3.5 bg-[#f7f7f6] border border-[#e6e6e3] rounded-[6px] text-[13px] leading-relaxed text-[#3f3f46]"
        >
          <IconEye :size="15" class="text-[#0a0a0a] mt-0.5" />
          <span>
            <strong class="font-semibold text-[#0a0a0a]">The quiz owner</strong>
            can see how you did on this quiz, including which answers you picked.
          </span>
        </div>

        <div class="flex gap-3 mt-2">
          <Button class="text-[14px]" @click="emit('start')">
            Start quiz <IconArrowRight :size="14" />
          </Button>
        </div>
      </div>
    </main>
  </div>

  <!-- Slides layout: centered -->
  <div v-else class="flex-1 flex flex-col">
    <div class="flex-1 flex items-center justify-center px-4 py-8 sm:px-6 sm:py-10 md:px-10 md:py-12">
      <div class="w-full max-w-140 text-center flex flex-col items-center gap-4">
        <div class="text-[11px] tracking-[0.14em] uppercase text-[#71717a]">Quiz</div>
        <h1 class="text-[26px] sm:text-[32px] md:text-[44px] font-semibold tracking-tight m-0 leading-tight">{{ meta.title }}</h1>
        <p class="text-[16px] text-[#3f3f46] m-0 leading-relaxed">{{ meta.description }}</p>
        <div class="flex gap-[22px] items-center text-[12.5px] text-[#71717a] mt-1">
          <span>{{ questionCount }} questions</span>
          <span class="w-[3px] h-[3px] rounded-full bg-[#e6e6e3] inline-block" />
          <span>≈ {{ estMinutes }} min</span>
        </div>
        <div
          v-if="meta.showOthersAttempts"
          class="grid gap-3 items-start px-4 py-3.5 bg-[#f7f7f6] border border-[#e6e6e3] rounded-[6px] text-[13px] leading-relaxed text-[#3f3f46] text-left max-w-[460px] w-full mt-2"
          style="grid-template-columns: 18px 1fr"
        >
          <IconEye :size="15" class="text-[#0a0a0a] mt-0.5" />
          <span>
            <strong class="font-semibold text-[#0a0a0a]">The quiz owner</strong>
            can see how you did on this quiz.
          </span>
        </div>
        <div class="flex gap-3 mt-3 justify-center">
          <Button class="text-[14px]" @click="emit('start')">
            Start quiz <IconArrowRight :size="14" />
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>
