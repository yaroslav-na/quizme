import { ref } from 'vue'
import type { Ref } from 'vue'
import {
  fetchQuizDetail,
  updateQuizMeta,
} from '@/entities/quiz'
import type { QuizDetail, Visibility, QuizMetaPatch } from '@/entities/quiz'

export function useQuizDetailMeta() {
  const quizDetail: Ref<QuizDetail | null> = ref(null)
  const loading = ref(true)
  const error: Ref<string | null> = ref(null)

  // Editable metadata draft state
  const title = ref('')
  const description = ref('')
  const visibility: Ref<Visibility> = ref('private')
  const showOthersAttempts = ref(false)

  async function loadDetail(id: string): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const data = await fetchQuizDetail(id)
      quizDetail.value = data
      title.value = data.title
      description.value = data.description
      visibility.value = data.visibility
      showOthersAttempts.value = data.showOthersAttempts
    } catch (e: any) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  async function saveMeta(id: string, patch: QuizMetaPatch): Promise<void> {
    await updateQuizMeta(id, patch)
  }

  return {
    quizDetail,
    loading,
    error,
    title,
    description,
    visibility,
    showOthersAttempts,
    loadDetail,
    saveMeta,
  }
}
