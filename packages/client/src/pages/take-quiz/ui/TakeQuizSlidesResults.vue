<script setup lang="ts">
import { IconRefresh } from '@tabler/icons-vue'
import { Button } from '@/shared/components/ui/button'
import type { Question } from '@/entities/quiz'
import { scoreQuestion } from '../lib/takeQuizLib'

const props = defineProps<{
  questions: Question[]
  picks: Record<string, string[]>
  score: { correct: number; total: number; pct: number }
}>()

const emit = defineEmits<{
  startReview: []
  reset: []
}>()
</script>

<template>
  <div class="flex-1 flex flex-col">
    <div class="flex-1 flex items-center justify-center px-4 py-8 sm:px-6 sm:py-10 md:px-10 md:py-12">
      <div class="w-full max-w-[600px] flex flex-col gap-6">

        <!-- Score card -->
        <div class="grid gap-1.5 px-5 py-7 sm:px-6 sm:py-8 md:px-7 md:py-9 bg-[#0a0a0a] text-white rounded-[6px] text-center shadow-md">
          <div class="text-[11px] tracking-[0.14em] uppercase text-[#a1a1aa] mb-2">Results</div>
          <div class="text-[48px] sm:text-[60px] md:text-[72px] font-medium tracking-tight leading-none text-white">
            {{ score.pct }}%
          </div>
          <div class="text-[12.5px] text-[#a1a1aa] mt-1.5">
            {{ score.correct }} / {{ score.total }} fully correct
          </div>
        </div>

        <!-- Per-question grid -->
        <div>
          <h3 class="text-[13px] font-semibold tracking-[0.08em] uppercase text-[#71717a] mt-3 mb-3">
            Per-question
          </h3>
          <div class="grid gap-2" style="grid-template-columns: repeat(auto-fill, minmax(48px, 1fr))">
            <div
              v-for="(q, i) in questions"
              :key="q.id"
              class="aspect-square rounded-[4px] border grid place-items-center text-[11px] tabular-nums"
              :class="
                scoreQuestion(q, picks[q.id] ?? [])
                  ? 'bg-[#157a44] border-[#0e5a31] text-white'
                  : 'bg-[#fbeeed] border-[#c0392b] text-[#9b2c1f]'
              "
              :title="q.title"
            >
              {{ i + 1 }}
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex gap-2.5 justify-center mt-2">
          <Button variant="outline" class="text-[13.5px]" @click="emit('startReview')">
            Review questions
          </Button>
          <Button class="text-[13.5px]" @click="emit('reset')">
            <IconRefresh :size="13" /> Try again
          </Button>
        </div>

      </div>
    </div>
  </div>
</template>
