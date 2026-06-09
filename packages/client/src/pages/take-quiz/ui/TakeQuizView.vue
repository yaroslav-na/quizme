<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useTakeQuiz } from '../model/useTakeQuiz'
import TakeQuizHeader from './TakeQuizHeader.vue'
import TakeQuizIntro from './TakeQuizIntro.vue'
import TakeQuizFormsBody from './TakeQuizFormsBody.vue'
import TakeQuizSlidesBody from './TakeQuizSlidesBody.vue'
import TakeQuizSlidesResults from './TakeQuizSlidesResults.vue'

const route = useRoute()

const {
  meta,
  questions,
  loading,
  error,
  load,
  mode,
  phase,
  picks,
  slideIdx,
  reviewing,
  start,
  reset,
  startReview,
  togglePick,
  submit,
  answeredCount,
  score,
  totalSlides,
  currentQuestion,
} = useTakeQuiz()

onMounted(() => load(route.params.id as string))

function handleToggle(questionId: number, optionId: string) {
  const q = questions.value.find((q) => q.id === questionId)
  if (q) togglePick(q, optionId)
}

function handleSubmit() {
  submit(route.params.id as string)
}
</script>

<template>
  <div
    class="min-h-screen bg-[#f7f7f6] flex flex-col"
    style="
      font-family: 'Helvetica Neue', Helvetica, Arial, system-ui, sans-serif;
      font-size: 14px;
      line-height: 1.4;
      color: #0a0a0a;
      -webkit-font-smoothing: antialiased;
    "
  >
    <TakeQuizHeader :phase="phase" :mode="mode" @update:mode="mode = $event" />

    <!-- Loading -->
    <div v-if="loading" class="flex-1 flex items-center justify-center">
      <div
        class="w-6 h-6 border-2 border-[#0a0a0a] border-t-transparent rounded-full animate-spin"
      />
    </div>
    <div v-else-if="error" class="flex-1 flex items-center justify-center text-red-600">
      {{ error }}
    </div>

    <template v-else-if="meta">
      <!-- ── INTRO (both modes) ───────────────────────────────────────────── -->
      <TakeQuizIntro
        v-if="phase === 'intro'"
        :meta="meta"
        :question-count="questions.length"
        :mode="mode"
        @start="start"
      />

      <!-- ── FORMS mode: taking + results ───────────────────────────────── -->
      <TakeQuizFormsBody
        v-else-if="mode === 'forms'"
        :meta="meta"
        :questions="questions"
        :phase="phase"
        :picks="picks"
        :answered-count="answeredCount"
        :score="score"
        @toggle="handleToggle"
        @submit="handleSubmit"
        @reset="reset"
      />

      <!-- ── SLIDES mode: results ────────────────────────────────────────── -->
      <TakeQuizSlidesResults
        v-else-if="phase === 'results'"
        :questions="questions"
        :picks="picks"
        :score="score"
        @start-review="startReview"
        @reset="reset"
      />

      <!-- ── SLIDES mode: taking (+ review) ─────────────────────────────── -->
      <TakeQuizSlidesBody
        v-else
        :meta="meta"
        :questions="questions"
        :picks="picks"
        :slide-idx="slideIdx"
        :total-slides="totalSlides"
        :current-question="currentQuestion"
        :answered-count="answeredCount"
        :reviewing="reviewing"
        @toggle="handleToggle"
        @update:slide-idx="slideIdx = $event"
        @submit="handleSubmit"
        @reset="reset"
      />
    </template>

    <!-- Footer -->
    <footer
      class="flex flex-wrap items-center justify-between gap-y-1 px-4 py-3.5 sm:px-6 md:px-10 md:py-4.5 bg-white border-t border-[#e6e6e3] text-[#71717a] text-[12.5px]"
    >
      <span>© 2026 quizme</span>
      <div class="flex gap-[22px]">
        <a href="#" class="hover:text-[#0a0a0a] transition-colors">Help</a>
        <a href="#" class="hover:text-[#0a0a0a] transition-colors">Privacy</a>
        <a href="#" class="hover:text-[#0a0a0a] transition-colors">Terms</a>
      </div>
    </footer>
  </div>
</template>
