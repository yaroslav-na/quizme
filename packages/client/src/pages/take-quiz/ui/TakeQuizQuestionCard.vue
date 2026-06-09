<script setup lang="ts">
import type { Question } from '@/entities/quiz'
import { optionState, scoreQuestion } from '../lib/takeQuizLib'
import type { Phase } from '../types/takeQuizTypes'
import TakeQuizOptionRow from './TakeQuizOptionRow.vue'

const props = defineProps<{
  question: Question
  index: number
  total: number
  phase: Phase
  picks: string[]
}>()

const emit = defineEmits<{ toggle: [optionId: string] }>()
</script>

<template>
  <article class="bg-white border border-[#e6e6e3] rounded-[6px] shadow-sm px-4 py-5 sm:px-6.5 sm:py-6 mb-3.5">
    <header class="flex items-baseline justify-between mb-4 gap-4">
      <span class="text-[11px] tracking-[0.12em] uppercase text-[#a1a1aa] tabular-nums">
        Question {{ index + 1 }} of {{ total }}
      </span>
      <span
        class="text-[11.5px]"
        :class="
          phase === 'results'
            ? scoreQuestion(question, picks)
              ? 'text-[#0e5a31] font-semibold'
              : 'text-[#9b2c1f] font-semibold'
            : 'text-[#71717a]'
        "
      >
        {{
          phase === 'results'
            ? scoreQuestion(question, picks)
              ? 'Fully correct'
              : 'Not quite'
            : question.payload.options.filter((o) => o.correct).length > 1
              ? 'Select all that apply'
              : 'Pick one'
        }}
      </span>
    </header>

    <h3 class="text-[17px] font-medium tracking-tight m-0 mb-[18px] leading-snug">
      {{ question.title }}
    </h3>

    <div class="flex flex-col gap-2">
      <TakeQuizOptionRow
        v-for="opt in question.payload.options"
        :key="opt.id"
        :option="opt"
        :picked="picks.includes(opt.id)"
        :locked="phase === 'results'"
        :state="phase === 'results' ? optionState(opt, picks) : undefined"
        @select="emit('toggle', opt.id)"
      />
    </div>
  </article>
</template>
