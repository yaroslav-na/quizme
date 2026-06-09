<script setup lang="ts">
import { IconPlus, IconDeviceFloppy } from '@tabler/icons-vue'
import { Card, CardHeader, CardTitle, CardDescription } from '@/shared/components/ui/card'
import { Button } from '@/shared/components/ui/button'
import QuizDetailQuestionItem from './QuizDetailQuestionItem.vue'
import type { Question } from '@/entities/quiz'

defineProps<{
  questions: Question[]
  saving: boolean
  openQuestionId: number | null
}>()

const emit = defineEmits<{
  add: []
  save: []
  toggle: [id: number]
  patch: [question: Question]
  delete: [id: number]
}>()
</script>

<template>
  <Card class="rounded-[6px] p-0 gap-0 mt-6 overflow-hidden">
    <CardHeader class="flex-row flex-wrap items-center justify-between px-4 sm:px-5.5 py-3.5 sm:py-4 border-b gap-4">
      <div>
        <CardTitle class="text-[15px]">Questions</CardTitle>
        <CardDescription class="text-[12.5px] mt-0.5">
          {{ questions.length }} questions · click any text to edit
        </CardDescription>
      </div>
      <div class="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" @click="emit('add')">
          <IconPlus :size="13" />
          Add question
        </Button>
        <Button size="sm" :disabled="saving" @click="emit('save')">
          <IconDeviceFloppy :size="13" />
          {{ saving ? 'Saving…' : 'Save changes' }}
        </Button>
      </div>
    </CardHeader>

    <!-- Question list -->
    <ul class="list-none m-0 p-0">
      <li
        v-for="(q, idx) in questions"
        :key="q.id"
        class="border-b border-[#ededeb] last:border-b-0"
      >
        <QuizDetailQuestionItem
          :question="q"
          :index="idx"
          :is-open="openQuestionId === q.id"
          @toggle="emit('toggle', q.id)"
          @patch="(updated) => emit('patch', updated)"
          @delete="emit('delete', q.id)"
        />
      </li>
    </ul>

    <!-- Empty state -->
    <div
      v-if="questions.length === 0"
      class="px-5.5 py-10 text-center text-[#71717a] text-[13.5px]"
    >
      No questions yet. Click "Add question" to start.
    </div>
  </Card>
</template>
