import { ref } from 'vue'
import { fetchQuizzes, deleteQuiz } from '@/entities/quiz'
import type { Quiz } from '@/entities/quiz'

export function useHomeQuizList() {
  const quizzes = ref<Quiz[]>([])
  const loading = ref(true)
  const error = ref<string | null>(null)

  async function load() {
    try {
      loading.value = true
      quizzes.value = await fetchQuizzes()
    } catch (e: unknown) {
      error.value = e instanceof Error ? e.message : String(e)
    } finally {
      loading.value = false
    }
  }

  async function remove(id: number) {
    await deleteQuiz(id)
    quizzes.value = quizzes.value.filter((q) => q.id !== id)
  }

  const featured = () => quizzes.value[0]
  const sideCards = () => quizzes.value.slice(1, 3)
  const gridCards = () => quizzes.value.slice(3)

  return { quizzes, loading, error, load, remove, featured, sideCards, gridCards }
}
