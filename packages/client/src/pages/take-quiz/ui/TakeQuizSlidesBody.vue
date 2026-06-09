<script setup lang="ts">
import { IconArrowLeft, IconArrowRight } from '@tabler/icons-vue'
import { Button } from '@/shared/components/ui/button'
import type { QuizDetail, Question } from '@/entities/quiz'
import { optionState } from '../lib/takeQuizLib'
import TakeQuizOptionRow from './TakeQuizOptionRow.vue'

const props = defineProps<{
  meta: QuizDetail
  questions: Question[]
  picks: Record<string, string[]>
  slideIdx: number
  totalSlides: number
  currentQuestion: Question | undefined
  answeredCount: number
  reviewing: boolean
}>()

const emit = defineEmits<{
  toggle: [questionId: number, optionId: string]
  'update:slideIdx': [value: number]
  submit: []
  reset: []
}>()

function dotState(i: number): 'current' | 'answered' | 'blank' {
  if (i === props.slideIdx) return 'current'
  return (props.picks[props.questions[i]?.id ?? ''] ?? []).length > 0 ? 'answered' : 'blank'
}
</script>

<template>
  <div class="flex-1 flex flex-col overflow-hidden">
    <!-- Top bar: title + dots + quit -->
    <div
      class="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6 px-4 py-3.5 sm:px-6 md:px-10 md:py-4.5 bg-white border-b border-[#e6e6e3]"
    >
      <span class="text-[13px] font-medium text-[#3f3f46] tracking-tight truncate">
        {{ meta.title }}
      </span>
      <div class="flex flex-wrap gap-1.5 items-center justify-self-center max-w-37.5 sm:max-w-full">
        <button
          v-for="(_, i) in questions"
          :key="i"
          class="h-1 rounded-full border-0 cursor-pointer transition-all"
          :class="{
            'bg-[#0a0a0a] w-7.5': dotState(i) === 'current',
            'bg-[#3f3f46] w-4.5': dotState(i) === 'answered',
            'bg-[#e6e6e3] w-4.5': dotState(i) === 'blank',
          }"
          @click="emit('update:slideIdx', i)"
        />
      </div>
      <Button
        variant="ghost"
        class="justify-self-end text-[12.5px] text-[#71717a] h-auto px-2 py-1"
        @click="emit('reset')"
      >
        Quit
      </Button>
    </div>

    <!-- Slide stage -->
    <div
      class="flex-1 flex items-center justify-center px-4 py-8 sm:px-6 sm:py-10 md:px-10 md:py-12 overflow-auto"
    >
      <div v-if="currentQuestion" class="w-full max-w-160 flex flex-col gap-7">
        <div class="text-[11px] tracking-[0.14em] uppercase text-[#71717a] tabular-nums">
          Question {{ slideIdx + 1 }} of {{ totalSlides }}
        </div>
        <h2
          class="text-[20px] sm:text-[24px] md:text-[30px] font-medium tracking-tight m-0 leading-snug"
        >
          {{ currentQuestion.title }}
        </h2>
        <p
          v-if="currentQuestion.payload.options.filter((o) => o.correct).length > 1"
          class="text-[12.5px] text-[#71717a] -mt-3 m-0"
        >
          Select all that apply
        </p>
        <div class="flex flex-col gap-2.5">
          <TakeQuizOptionRow
            v-for="opt in currentQuestion.payload.options"
            :key="opt.id"
            :option="opt"
            :picked="(picks[currentQuestion.id] ?? []).includes(opt.id)"
            :locked="reviewing"
            :state="reviewing ? optionState(opt, picks[currentQuestion.id] ?? []) : undefined"
            :icon-size="11"
            class="text-[16px]"
            @select="emit('toggle', currentQuestion.id, opt.id)"
          />
        </div>
      </div>
    </div>

    <!-- Nav bar -->
    <div
      class="flex justify-between items-center px-4 py-3.5 pb-4.5 sm:px-6 md:px-10 md:py-4.5 md:pb-5.5 bg-white border-t border-[#e6e6e3]"
    >
      <Button
        variant="outline"
        class="text-[13.5px]"
        :disabled="slideIdx === 0"
        @click="emit('update:slideIdx', slideIdx - 1)"
      >
        <IconArrowLeft :size="14" /> Previous
      </Button>
      <span class="text-[12.5px] text-[#71717a] tabular-nums">
        {{ slideIdx + 1 }} / {{ totalSlides }}
      </span>
      <Button
        v-if="slideIdx < totalSlides - 1"
        variant="outline"
        class="text-[13.5px]"
        @click="emit('update:slideIdx', slideIdx + 1)"
      >
        Next <IconArrowRight :size="14" />
      </Button>
      <Button v-else class="text-[13.5px]" :disabled="answeredCount === 0" @click="emit('submit')">
        Submit <IconArrowRight :size="14" />
      </Button>
    </div>
  </div>
</template>
