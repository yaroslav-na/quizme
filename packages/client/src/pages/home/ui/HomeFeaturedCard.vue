<script setup lang="ts">
import { IconFileText, IconPencil, IconTrash } from '@tabler/icons-vue'
import { Button } from '@/shared/components/ui/button'
import type { Quiz } from '@/entities/quiz'

defineProps<{ quiz: Quiz }>()
const emit = defineEmits<{
  click: []
  edit: []
  delete: []
}>()
</script>

<template>
  <article
    class="bg-[#0a0a0a] text-white border border-[#0a0a0a] rounded-[6px] shadow-sm p-5 md:p-7 flex flex-col justify-between min-h-40 md:min-h-50 cursor-pointer hover:shadow-lg transition-shadow"
    @click="emit('click')"
  >
    <div>
      <div class="text-[11px] tracking-[0.14em] uppercase text-[#a1a1aa] mb-3">Most recent</div>
      <h2 class="text-[20px] sm:text-[22px] md:text-[26px] font-medium tracking-tight leading-tight m-0 mb-2.5 max-w-[22ch]">
        {{ quiz.title }}
      </h2>
    </div>
    <div class="flex items-center justify-between">
      <span class="inline-flex items-center gap-1.5 text-[#a1a1aa] text-[12.5px] tabular-nums">
        <IconFileText :size="12" class="text-[#71717a]" />
        {{ quiz.questionCount }} questions
      </span>
      <div class="flex gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          class="text-[#a1a1aa] hover:bg-white/10 hover:text-white"
          aria-label="Edit"
          @click.stop="emit('edit')"
        >
          <IconPencil :size="13" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          class="text-[#a1a1aa] hover:bg-white/10 hover:text-white"
          aria-label="Delete"
          @click.stop="emit('delete')"
        >
          <IconTrash :size="13" />
        </Button>
      </div>
    </div>
  </article>
</template>
