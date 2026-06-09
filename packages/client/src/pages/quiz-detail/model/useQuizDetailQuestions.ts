import { ref } from 'vue'
import type { Ref } from 'vue'
import { updateQuizQuestions } from '@/entities/quiz'
import type { Question } from '@/entities/quiz'

export function useQuizDetailQuestions() {
  const questionList: Ref<Question[]> = ref([])
  const saving = ref(false)
  const openQuestionId: Ref<number | null> = ref(null)

  function initQuestions(list: Question[]): void {
    questionList.value = list
    openQuestionId.value = list[0]?.id ?? null
  }

  async function saveQuestions(id: string): Promise<void> {
    saving.value = true
    try {
      await updateQuizQuestions(id, questionList.value)
    } finally {
      saving.value = false
    }
  }

  function addQuestion(): void {
    const nid = -Date.now()
    const q: Question = {
      id: nid,
      title: 'New question',
      payload: {
        options: [
          { id: '1', text: 'Option A', correct: true },
          { id: '2', text: 'Option B', correct: false },
        ],
      },
    }
    questionList.value = [...questionList.value, q]
    openQuestionId.value = nid
  }

  function patchQuestion(updated: Question): void {
    questionList.value = questionList.value.map((q) => (q.id === updated.id ? updated : q))
  }

  function deleteQuestion(id: number): void {
    questionList.value = questionList.value.filter((q) => q.id !== id)
  }

  function toggleAccordion(id: number): void {
    openQuestionId.value = openQuestionId.value === id ? null : id
  }

  return {
    questionList,
    saving,
    openQuestionId,
    initQuestions,
    saveQuestions,
    addQuestion,
    patchQuestion,
    deleteQuestion,
    toggleAccordion,
  }
}
