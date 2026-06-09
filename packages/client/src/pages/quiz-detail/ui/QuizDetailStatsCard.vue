<script setup lang="ts">
import { computed } from 'vue'
import { Card } from '@/shared/components/ui/card'
import type { QuizDetail } from '@/entities/quiz'

const props = defineProps<{
  quiz: QuizDetail
}>()

const chartBars = computed(() =>
  props.quiz.recentAttempts.map((a) => ({
    pct: a.total > 0 ? Math.round((a.correct / a.total) * 100) : 0,
    label: `${a.correct}/${a.total}`,
  })),
)
</script>

<template>
  <Card class="rounded-[6px] p-0 gap-0 mt-6 overflow-hidden">
    <div class="grid grid-cols-1 md:grid-cols-[1fr_1fr_2.2fr]">
      <div class="flex flex-col gap-1 p-4 md:p-5.5 border-b md:border-b-0 md:border-r border-[#ededeb]">
        <span class="text-[11px] tracking-widest uppercase text-[#a1a1aa] font-medium">Attempts</span>
        <span class="text-[28px] md:text-[36px] font-semibold tracking-tight leading-none tabular-nums text-[#0a0a0a]">
          {{ quiz.attemptCount.toLocaleString() }}
        </span>
        <span class="text-[12px] text-[#71717a]">+8 this week</span>
      </div>

      <div class="flex flex-col gap-1 p-4 md:p-5.5 border-b md:border-b-0 md:border-r border-[#ededeb]">
        <span class="text-[11px] tracking-widest uppercase text-[#a1a1aa] font-medium">Avg score</span>
        <span class="text-[28px] md:text-[36px] font-semibold tracking-tight leading-none tabular-nums text-[#0a0a0a]">
          {{ quiz.averageScorePct }}%
        </span>
        <span class="text-[12px] text-[#71717a]">across {{ chartBars.length }} recent</span>
      </div>

      <!-- Bar chart -->
      <div class="p-4.5 flex flex-col gap-2.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] tracking-widest uppercase text-[#a1a1aa] font-medium">Recent attempts</span>
          <span class="text-[11px] text-[#a1a1aa]">% correct</span>
        </div>
        <div v-if="chartBars.length" class="flex items-end gap-0.75 h-13">
          <div
            v-for="(bar, i) in chartBars"
            :key="i"
            class="flex-1 h-full flex items-end group cursor-default"
            :title="`${bar.label} correct`"
          >
            <div class="w-full bg-[#f3f3f1] rounded-t-[2px] h-full flex flex-col justify-end overflow-hidden">
              <div
                class="bg-[#0a0a0a] rounded-t-[2px] group-hover:bg-[#3f3f46] transition-colors"
                :style="{ height: `${bar.pct}%`, minHeight: '2px' }"
              />
            </div>
          </div>
        </div>
        <div v-else class="h-13 flex items-center text-[#a1a1aa] text-[12px]">
          No attempts yet
        </div>
        <div class="flex justify-between text-[11px] text-[#a1a1aa]">
          <span>{{ chartBars.length }} attempts ago</span>
          <span>most recent</span>
        </div>
      </div>
    </div>
  </Card>
</template>
