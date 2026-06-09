<script setup lang="ts">
import {
  IconChevronDown,
  IconCheck,
  IconTrash,
  IconPlus,
} from '@tabler/icons-vue'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import type { Question } from '@/entities/quiz'

const props = defineProps<{
  question: Question
  index: number
  isOpen: boolean
}>()

const emit = defineEmits<{
  toggle: []
  patch: [question: Question]
  delete: []
}>()

function toggleOption(optionId: string) {
  emit('patch', {
    ...props.question,
    payload: {
      options: props.question.payload.options.map((o) =>
        o.id === optionId ? { ...o, correct: !o.correct } : o,
      ),
    },
  })
}

function addOption() {
  const maxNum = Math.max(
    0,
    ...props.question.payload.options.map((o) => {
      const num = Number(o.id)
      return isNaN(num) ? 0 : num
    }),
  )
  emit('patch', {
    ...props.question,
    payload: {
      options: [
        ...props.question.payload.options,
        { id: String(maxNum + 1), text: 'New option', correct: false },
      ],
    },
  })
}

function deleteOption(optionId: string) {
  emit('patch', {
    ...props.question,
    payload: {
      options: props.question.payload.options.filter((o) => o.id !== optionId),
    },
  })
}
</script>

<template>
  <!-- Question row (accordion toggle) -->
  <div
    class="grid grid-cols-[32px_1fr_auto_22px] items-center gap-2 sm:gap-3.5 px-3.5 sm:px-5.5 py-4 cursor-pointer hover:bg-[#f7f7f6] transition-colors"
    @click="emit('toggle')"
  >
    <span class="text-[11px] font-medium tabular-nums text-[#a1a1aa] tracking-[0.06em]">
      Q{{ String(index + 1).padStart(2, '0') }}
    </span>
    <!-- Editable question text -->
    <span
      contenteditable="true"
      class="text-[14.5px] font-medium text-[#0a0a0a] tracking-tight outline-none rounded-[3px] px-1 -mx-1 focus:bg-white focus:shadow-[0_0_0_2px_rgba(15,15,15,0.08)] cursor-text"
      :data-question-id="question.id"
      @click.stop
      @blur="
        (e) =>
          emit('patch', {
            ...question,
            title: (e.target as HTMLElement).textContent?.trim() || question.title,
          })
      "
      @keydown.enter.prevent="($event.target as HTMLElement).blur()"
      @keydown.escape="
        ;($event.target as HTMLElement).textContent = question.title
        ;($event.target as HTMLElement).blur()
      "
      >{{ question.title }}</span
    >
    <!-- Correct badge -->
    <Badge
      variant="outline"
      class="text-[11.5px] tabular-nums text-[#71717a] bg-[#f7f7f6] gap-1.5"
    >
      <IconCheck :size="11" />
      {{ question.payload.options.filter((o) => o.correct).length }} / {{ question.payload.options.length }}
    </Badge>
    <!-- Chevron -->
    <IconChevronDown
      :size="14"
      class="text-[#a1a1aa] transition-transform duration-200"
      :class="isOpen ? 'rotate-180' : ''"
    />
  </div>

  <!-- Expanded options -->
  <div v-if="isOpen" class="px-3.5 sm:px-5.5 pb-3.5 sm:pb-5.5 pt-1.5 flex flex-col gap-2">
    <div
      v-for="opt in question.payload.options"
      :key="opt.id"
      class="grid grid-cols-[24px_1fr_auto] items-center gap-2 sm:gap-3.5 px-4 py-3 bg-white border rounded-[6px] transition-all group"
      :class="opt.correct ? 'border-[#0a0a0a] bg-black/[0.03] shadow-sm' : 'border-[#e6e6e3]'"
    >
      <!-- Correct checkbox -->
      <button
        type="button"
        class="w-5 h-5 rounded-[4px] border grid place-items-center cursor-pointer transition-colors flex-shrink-0"
        :class="
          opt.correct
            ? 'bg-[#0a0a0a] border-[#0a0a0a] text-white'
            : 'bg-white border-[#e6e6e3] text-transparent hover:border-[#b8b8b3]'
        "
        :aria-pressed="opt.correct"
        @click="toggleOption(opt.id)"
      >
        <IconCheck :size="11" />
      </button>
      <!-- Editable option text -->
      <span
        contenteditable="true"
        class="text-[13.5px] text-[#0a0a0a] outline-none rounded-[3px] px-1 -mx-1 focus:bg-white focus:shadow-[0_0_0_2px_rgba(15,15,15,0.08)] cursor-text"
        @blur="
          (e) =>
            emit('patch', {
              ...question,
              payload: {
                options: question.payload.options.map((o) =>
                  o.id === opt.id
                    ? { ...o, text: (e.target as HTMLElement).textContent?.trim() || o.text }
                    : o,
                ),
              },
            })
        "
        @keydown.enter.prevent="($event.target as HTMLElement).blur()"
        @keydown.escape="
          ;($event.target as HTMLElement).textContent = opt.text
          ;($event.target as HTMLElement).blur()
        "
        >{{ opt.text }}</span
      >
      <!-- Delete option (show on row hover) -->
      <Button
        variant="ghost"
        size="icon-sm"
        class="size-6.5 text-[#a1a1aa] opacity-0 group-hover:opacity-100"
        @click="deleteOption(opt.id)"
      >
        <IconTrash :size="13" />
      </Button>
    </div>

    <!-- Footer: add option + delete question -->
    <div class="flex items-center justify-between mt-1">
      <Button
        variant="ghost"
        size="sm"
        class="text-[12.5px] text-[#71717a] gap-1.5 h-auto px-2.5 py-1.5"
        @click="addOption"
      >
        <IconPlus :size="12" />
        Add option
      </Button>
      <Button
        variant="ghost"
        size="sm"
        class="text-[12.5px] text-[#71717a] gap-1.5 h-auto px-2.5 py-1.5 hover:bg-red-50 hover:text-red-600"
        @click="emit('delete')"
      >
        <IconTrash :size="12" />
        Delete question
      </Button>
    </div>
  </div>
</template>
