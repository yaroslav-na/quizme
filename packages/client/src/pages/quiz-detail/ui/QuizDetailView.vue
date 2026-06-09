<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { IconArrowLeft } from '@tabler/icons-vue'
import { AppLayout } from '@/widgets/AppLayout'
import { Button } from '@/shared/components/ui/button'
import { ROUTES } from '@/shared/config/routes'
import { useQuizDetailMeta } from '../model/useQuizDetailMeta'
import { useQuizDetailQuestions } from '../model/useQuizDetailQuestions'
import QuizDetailStatsCard from './QuizDetailStatsCard.vue'
import QuizDetailSettingsCard from './QuizDetailSettingsCard.vue'
import QuizDetailQuestionsCard from './QuizDetailQuestionsCard.vue'
import type { QuizMetaPatch } from '@/entities/quiz'

const route = useRoute()
const router = useRouter()

const { quizDetail, loading, error, title, description, visibility, loadDetail, saveMeta } =
  useQuizDetailMeta()

const {
  questionList,
  saving,
  openQuestionId,
  initQuestions,
  saveQuestions,
  addQuestion,
  patchQuestion,
  deleteQuestion,
  toggleAccordion,
} = useQuizDetailQuestions()

onMounted(async () => {
  const id = route.params.id as string
  await loadDetail(id)
  if (quizDetail.value) {
    initQuestions(quizDetail.value.questionList ?? [])
  }
})

async function handleSaveMeta(patch: QuizMetaPatch) {
  try {
    await saveMeta(route.params.id as string, patch)
  } catch (e: any) {
    alert(e.message)
  }
}

async function handleSaveQuestions() {
  try {
    await saveQuestions(route.params.id as string)
  } catch (e: any) {
    alert(e.message)
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
</script>

<template>
  <AppLayout>
    <div
      class="flex-1 px-4 py-5 sm:px-6 sm:py-6 md:px-10 md:py-8 max-w-245 w-full mx-auto pb-10 md:pb-14"
      style="font-family: 'Helvetica Neue', Helvetica, Arial, system-ui, sans-serif"
    >
      <!-- Back -->
      <Button
        variant="ghost"
        class="text-[12.5px] text-[#71717a] hover:text-[#0a0a0a] mb-4.5 -ml-1 gap-1.5 h-auto px-1 py-1"
        @click="router.push(ROUTES.home())"
      >
        <IconArrowLeft :size="13" />
        All quizzes
      </Button>

      <!-- Loading skeleton -->
      <div v-if="loading" class="flex flex-col gap-6">
        <div class="h-8 w-64 rounded bg-[#e6e6e3] animate-pulse" />
        <div class="h-36 rounded-[6px] bg-[#e6e6e3] animate-pulse" />
        <div class="h-48 rounded-[6px] bg-[#e6e6e3] animate-pulse" />
      </div>

      <div v-else-if="error" class="text-red-600 text-sm">{{ error }}</div>

      <template v-else-if="quizDetail">
        <!-- Title row -->
        <div class="flex flex-wrap items-end justify-between gap-4 mb-1.5">
          <div>
            <h1 class="text-[22px] sm:text-[26px] md:text-[30px] font-semibold tracking-tight m-0">
              {{ quizDetail.title }}
            </h1>
            <p class="text-[#71717a] text-[13px] mt-1.5 m-0">
              Created {{ formatDate(quizDetail.createdAt) }} · edited
              {{ formatDate(quizDetail.updatedAt) }}
            </p>
          </div>
          <Button
            variant="outline"
            class="text-[13.5px] whitespace-nowrap"
            @click="router.push(ROUTES.takeQuiz(quizDetail.id))"
          >
            Take quiz
          </Button>
        </div>

        <QuizDetailStatsCard :quiz="quizDetail" />

        <QuizDetailSettingsCard
          :title="title"
          :description="description"
          :visibility="visibility"
          @save="handleSaveMeta"
        />

        <QuizDetailQuestionsCard
          :questions="questionList"
          :saving="saving"
          :open-question-id="openQuestionId"
          @add="addQuestion"
          @save="handleSaveQuestions"
          @toggle="toggleAccordion"
          @patch="patchQuestion"
          @delete="deleteQuestion"
        />
      </template>
    </div>
  </AppLayout>
</template>
