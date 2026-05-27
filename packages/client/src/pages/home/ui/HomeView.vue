<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth, SignIn } from '@clerk/vue'
import { IconFileText, IconPlus } from '@tabler/icons-vue'
import { AppLayout } from '@/widgets/AppLayout'
import { createQuiz } from '@/entities/quiz'
import { ROUTES } from '@/shared/config/routes'
import { Button } from '@/shared/components/ui/button'
import { useHomeQuizList } from '../model/useHomeQuizList'
import HomeFeaturedCard from './HomeFeaturedCard.vue'
import HomeQuizCard from './HomeQuizCard.vue'

const router = useRouter()
const { isSignedIn, isLoaded } = useAuth()
const { quizzes, loading, error, load, remove, featured, sideCards, gridCards } = useHomeQuizList()

async function handleCreateQuiz() {
  try {
    const q = await createQuiz()
    router.push(ROUTES.quiz(q.id))
  } catch (e: unknown) {
    alert(e instanceof Error ? e.message : String(e))
  }
}

async function handleDelete(id: string) {
  if (!confirm('Delete this quiz?')) return
  try {
    await remove(id)
  } catch (e: unknown) {
    alert(e instanceof Error ? e.message : String(e))
  }
}

onMounted(() => {
  if (isLoaded.value && isSignedIn.value) load()
})

watch([isLoaded, isSignedIn], ([loaded, signedIn]) => {
  if (loaded && signedIn) load()
})
</script>

<template>
  <!-- Unauthenticated splash -->
  <div v-if="isLoaded && !isSignedIn" class="min-h-screen bg-[#f7f7f6] flex items-center justify-center" style="font-family:'Helvetica Neue',Helvetica,Arial,system-ui,sans-serif">
    <div class="bg-white border border-[#e6e6e3] rounded-lg shadow-sm p-10 flex flex-col items-center gap-6 w-full max-w-sm">
      <div class="flex items-center gap-2.5 font-semibold text-base tracking-tight">
        <span class="w-[22px] h-[22px] border border-[#0a0a0a] rounded-[4px] grid place-items-center">
          <span class="w-2 h-2 bg-[#0a0a0a] rounded-[1px] block" />
        </span>
        quizme
      </div>
      <SignIn />
    </div>
  </div>

  <AppLayout v-else>
    <div class="flex-1 p-4 sm:p-6 md:p-10">

      <!-- Page header -->
      <div class="flex items-end justify-between mb-7 gap-6">
        <div>
          <h1 class="text-[28px] font-semibold tracking-tight leading-tight m-0 mb-1">Your quizzes</h1>
          <p v-if="!loading" class="text-[#71717a] text-[13.5px] m-0">
            {{ quizzes.length }} quiz{{ quizzes.length !== 1 ? 'zes' : '' }} · last edited 2 days ago
          </p>
        </div>
        <Button class="text-[13.5px] whitespace-nowrap shrink-0" @click="handleCreateQuiz">
          <IconPlus :size="14" />
          New quiz
        </Button>
      </div>

      <!-- Loading skeleton -->
      <template v-if="loading">
        <div class="grid grid-cols-1 md:grid-cols-[1.4fr_1fr] gap-4 mb-7">
          <div class="h-48 rounded-[6px] bg-[#e6e6e3] animate-pulse" />
          <div class="flex flex-col gap-4">
            <div class="flex-1 rounded-[6px] bg-[#e6e6e3] animate-pulse" />
            <div class="flex-1 rounded-[6px] bg-[#e6e6e3] animate-pulse" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div v-for="i in 6" :key="i" class="h-32 rounded-[6px] bg-[#e6e6e3] animate-pulse" />
        </div>
      </template>

      <!-- Error -->
      <div v-else-if="error" class="text-red-600 text-sm">{{ error }}</div>

      <!-- Empty state -->
      <div v-else-if="quizzes.length === 0" class="flex flex-col items-center gap-4 py-20 text-center">
        <div class="w-12 h-12 rounded-full bg-[#f3f3f1] border border-[#e6e6e3] grid place-items-center">
          <IconFileText :size="20" class="text-[#a1a1aa]" />
        </div>
        <div>
          <p class="font-medium text-[#0a0a0a] mb-1">No quizzes yet</p>
          <p class="text-[#71717a] text-sm">Create your first quiz to get started.</p>
        </div>
        <Button class="text-[13.5px]" @click="handleCreateQuiz">
          <IconPlus :size="14" />
          New quiz
        </Button>
      </div>

      <!-- Layout: Hero + grid -->
      <template v-else>

        <!-- Hero row: featured card + 2 side cards -->
        <div class="grid grid-cols-1 md:grid-cols-[1.4fr_1fr] gap-4 mb-7">
          <HomeFeaturedCard
            :quiz="featured()!"
            @click="router.push(ROUTES.quiz(featured()!.id))"
            @edit="router.push(ROUTES.quiz(featured()!.id))"
            @delete="handleDelete(featured()!.id)"
          />

          <div class="flex flex-col gap-4">
            <HomeQuizCard
              v-for="q in sideCards()"
              :key="q.id"
              :quiz="q"
              variant="side"
              @click="router.push(ROUTES.quiz(q.id))"
              @edit="router.push(ROUTES.quiz(q.id))"
              @delete="handleDelete(q.id)"
            />
          </div>
        </div>

        <!-- 3-column grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <HomeQuizCard
            v-for="q in gridCards()"
            :key="q.id"
            :quiz="q"
            variant="grid"
            @click="router.push(ROUTES.quiz(q.id))"
            @edit="router.push(ROUTES.quiz(q.id))"
            @delete="handleDelete(q.id)"
          />
        </div>

      </template>
    </div>
  </AppLayout>
</template>
