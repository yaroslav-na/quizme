import { ref, computed } from 'vue'
import type { Ref } from 'vue'
import { fetchQuizDetail, submitAttempt } from '@/entities/quiz'
import type { QuizDetail, Question } from '@/entities/quiz'
import { scoreQuestion } from '../lib/takeQuizLib'
import type { Phase, Mode } from '../types/takeQuizTypes'

export function useTakeQuiz() {
  // ─── Data ──────────────────────────────────────────────────────────────────

  const meta: Ref<QuizDetail | null> = ref(null)
  const questions: Ref<Question[]> = ref([])
  const loading = ref(true)
  const error: Ref<string | null> = ref(null)

  async function load(id: string): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const data = await fetchQuizDetail(id)
      meta.value = data
      questions.value = data.questionList ?? []
    } catch (e: unknown) {
      error.value = e instanceof Error ? e.message : String(e)
    } finally {
      loading.value = false
    }
  }

  // ─── Session state ─────────────────────────────────────────────────────────

  const mode: Ref<Mode> = ref('forms')
  const phase: Ref<Phase> = ref('intro')
  const picks: Ref<Record<string, string[]>> = ref({})
  const slideIdx = ref(0)
  const reviewing = ref(false)

  // ─── Actions ───────────────────────────────────────────────────────────────

  function start(): void {
    phase.value = 'taking'
    reviewing.value = false
    slideIdx.value = 0
  }

  function reset(): void {
    picks.value = {}
    phase.value = 'intro'
    reviewing.value = false
    slideIdx.value = 0
  }

  function startReview(): void {
    reviewing.value = true
    phase.value = 'taking'
    slideIdx.value = 0
  }

  function togglePick(q: Question, oid: string): void {
    const cur = picks.value[q.id] ?? []
    const isMulti = q.payload.options.filter((o) => o.correct).length > 1
    if (isMulti) {
      picks.value = {
        ...picks.value,
        [q.id]: cur.includes(oid) ? cur.filter((x) => x !== oid) : [...cur, oid],
      }
    } else {
      picks.value = {
        ...picks.value,
        [q.id]: cur.includes(oid) ? [] : [oid],
      }
    }
  }

  async function submit(id: string): Promise<void> {
    try {
      await submitAttempt(id, picks.value)
    } catch {
      // non-blocking — submission failure shouldn't block the results screen
    }
    phase.value = 'results'
  }

  // ─── Computed ──────────────────────────────────────────────────────────────

  const answeredCount = computed(
    () => Object.values(picks.value).filter((arr) => arr && arr.length > 0).length,
  )

  const score = computed(() => {
    const correct = questions.value.filter(
      (q) => scoreQuestion(q, picks.value[q.id] ?? []),
    ).length
    const total = questions.value.length
    return { correct, total, pct: total > 0 ? Math.round((correct / total) * 100) : 0 }
  })

  const totalSlides = computed(() => questions.value.length)
  const currentQuestion = computed(() => questions.value[slideIdx.value])

  function isMulti(q: Question): boolean {
    return q.payload.options.filter((o) => o.correct).length > 1
  }

  function dotState(i: number): 'current' | 'answered' | 'blank' {
    if (i === slideIdx.value) return 'current'
    return (picks.value[questions.value[i]?.id ?? ''] ?? []).length > 0 ? 'answered' : 'blank'
  }

  return {
    // data
    meta,
    questions,
    loading,
    error,
    load,
    // session
    mode,
    phase,
    picks,
    slideIdx,
    reviewing,
    // actions
    start,
    reset,
    startReview,
    togglePick,
    submit,
    // computed
    answeredCount,
    score,
    totalSlides,
    currentQuestion,
    isMulti,
    dotState,
  }
}
