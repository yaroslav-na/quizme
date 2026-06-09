<script setup lang="ts">
import { IconArrowRight, IconRefresh } from '@tabler/icons-vue'
import { Button } from '@/shared/components/ui/button'
import type { QuizDetail, Question } from '@/entities/quiz'
import type { Phase } from '../types/takeQuizTypes'
import TakeQuizQuestionCard from './TakeQuizQuestionCard.vue'

const props = defineProps<{
  meta: QuizDetail
  questions: Question[]
  phase: Phase
  picks: Record<string, string[]>
  answeredCount: number
  score: { correct: number; total: number; pct: number }
}>()

const emit = defineEmits<{
  toggle: [questionId: number, optionId: string]
  submit: []
  reset: []
}>()
</script>

<template>
  <div class="flex-1 flex flex-col">
    <main class="flex-1 px-4 py-6 sm:px-6 md:px-10 md:py-8 max-w-190 mx-auto w-full">
      <!-- Sticky progress bar -->
      <div
        v-if="phase === 'taking'"
        class="sticky top-12 md:top-14.25 flex items-center justify-between bg-[rgba(247,247,246,0.9)] backdrop-blur border-b border-[#e6e6e3] py-3.5 px-4 -mx-4 sm:px-6 sm:-mx-6 md:px-10 md:-mx-10 z-10 mb-6"
      >
        <span class="text-[12px] text-[#71717a] tabular-nums">
          {{ answeredCount }} of {{ questions.length }} answered
        </span>
        <div class="flex-1 max-w-[320px] h-1 bg-[#e6e6e3] rounded-full overflow-hidden mx-4">
          <div
            class="h-full bg-[#0a0a0a] rounded-full transition-all"
            :style="{ width: `${(answeredCount / questions.length) * 100}%` }"
          />
        </div>
        <Button
          variant="ghost"
          class="text-[12.5px] text-[#71717a] h-auto px-2 py-1"
          @click="emit('reset')"
        >
          Exit
        </Button>
      </div>

      <!-- Results banner -->
      <div
        v-if="phase === 'results'"
        class="grid grid-cols-[1fr_auto] items-center gap-6 px-7 py-6 bg-[#0a0a0a] text-white rounded-[6px] mb-6 shadow-md"
      >
        <div>
          <div class="text-[11px] tracking-[0.14em] uppercase text-[#a1a1aa] mb-2">Results</div>
          <h2 class="text-[20px] sm:text-[24px] md:text-[30px] font-medium tracking-tight m-0">
            {{ meta.title }}
          </h2>
          <div class="text-[#a1a1aa] text-[13px] mt-1">
            {{ score.correct }} of {{ score.total }} fully correct
          </div>
        </div>
        <div class="text-right tabular-nums">
          <div
            class="text-[36px] sm:text-[44px] md:text-[52px] font-medium tracking-tight leading-none text-white"
          >
            {{ score.pct }}%
          </div>
          <div class="text-[12.5px] text-[#a1a1aa] mt-1.5">
            {{ score.correct }} / {{ score.total }}
          </div>
        </div>
      </div>

      <!-- Questions -->
      <TakeQuizQuestionCard
        v-for="(q, i) in questions"
        :key="q.id"
        :question="q"
        :index="i"
        :total="questions.length"
        :phase="phase"
        :picks="picks[q.id] ?? []"
        @toggle="(oid) => emit('toggle', q.id, oid)"
      />

      <!-- Submit -->
      <div v-if="phase === 'taking'" class="flex justify-end mt-4">
        <Button class="text-[14px]" :disabled="answeredCount === 0" @click="emit('submit')">
          Submit answers <IconArrowRight :size="14" />
        </Button>
      </div>

      <!-- After results actions -->
      <div v-if="phase === 'results'" class="flex justify-end gap-2.5 mt-6">
        <Button variant="outline" class="text-[13.5px]" @click="emit('reset')">
          <IconRefresh :size="13" /> Try again
        </Button>
      </div>
    </main>
  </div>
</template>
