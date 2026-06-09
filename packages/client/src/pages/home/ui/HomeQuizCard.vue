<script setup lang="ts">
import { IconFileText, IconPencil, IconTrash } from '@tabler/icons-vue'
import { Button } from '@/shared/components/ui/button'
import type { Quiz } from '@/entities/quiz'

defineProps<{
  quiz: Quiz
  variant: 'side' | 'grid'
}>()

const emit = defineEmits<{
  click: []
  edit: []
  delete: []
}>()
</script>

<template>
  <!-- Side variant -->
  <article
    v-if="variant === 'side'"
    class="bg-white border border-[#e6e6e3] rounded-[6px] shadow-sm px-5 py-[18px] flex items-center justify-between gap-3 flex-1 cursor-pointer hover:shadow-md hover:border-[#d8d8d3] transition-all"
    @click="emit('click')"
  >
    <div class="min-w-0">
      <div class="font-medium text-[14.5px] tracking-tight mb-1 text-[#0a0a0a] truncate">{{ quiz.title }}</div>
      <span class="inline-flex items-center gap-1.5 text-[#71717a] text-[12.5px] tabular-nums">
        <IconFileText :size="12" class="text-[#a1a1aa]" />
        {{ quiz.questionCount }} questions
      </span>
    </div>
    <div class="flex gap-1 shrink-0">
      <Button variant="ghost" size="icon-sm" class="size-7 text-[#71717a]" aria-label="Edit" @click.stop="emit('edit')">
        <IconPencil :size="13" />
      </Button>
      <Button variant="ghost" size="icon-sm" class="size-7 text-[#71717a]" aria-label="Delete" @click.stop="emit('delete')">
        <IconTrash :size="13" />
      </Button>
    </div>
  </article>

  <!-- Grid variant -->
  <article
    v-else
    class="bg-white border border-[#e6e6e3] rounded-[6px] shadow-sm p-4 sm:p-5 flex flex-col gap-4 min-h-27.5 sm:min-h-32.5 cursor-pointer hover:shadow-md hover:border-[#d8d8d3] transition-all"
    @click="emit('click')"
  >
    <div class="font-medium text-[15px] tracking-tight text-[#0a0a0a] leading-snug flex-1">
      {{ quiz.title }}
    </div>
    <div class="flex items-center justify-between mt-auto">
      <span class="inline-flex items-center gap-1.5 text-[#71717a] text-[12.5px] tabular-nums">
        <IconFileText :size="12" class="text-[#a1a1aa]" />
        {{ quiz.questionCount }} questions
      </span>
      <div class="flex gap-1">
        <Button variant="ghost" size="icon-sm" class="size-7 text-[#71717a]" aria-label="Edit" @click.stop="emit('edit')">
          <IconPencil :size="13" />
        </Button>
        <Button variant="ghost" size="icon-sm" class="size-7 text-[#71717a]" aria-label="Delete" @click.stop="emit('delete')">
          <IconTrash :size="13" />
        </Button>
      </div>
    </div>
  </article>
</template>
