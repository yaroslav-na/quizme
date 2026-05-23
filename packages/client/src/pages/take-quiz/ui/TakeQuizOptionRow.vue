<script setup lang="ts">
import { IconCheck, IconX } from '@tabler/icons-vue'
import type { Option } from '@/entities/quiz'
import { optClass, tickClass, tagText } from '../lib/takeQuizLib'
import type { OptionState } from '../types/takeQuizTypes'

defineProps<{
  option: Option
  picked: boolean
  locked: boolean
  state?: OptionState
  iconSize?: number
}>()

const emit = defineEmits<{ select: [] }>()
</script>

<template>
  <button
    :class="optClass(state, picked, locked)"
    style="grid-template-columns: 22px 1fr auto"
    @click="!locked && emit('select')"
  >
    <span :class="tickClass(state, picked, locked)">
      <IconX v-if="locked && state === 'wrong'" :size="iconSize ?? 10" />
      <IconCheck v-else :size="iconSize ?? 10" />
    </span>
    <span>{{ option.text }}</span>
    <span
      v-if="locked && state && tagText(state)"
      class="text-[11px] tracking-[0.08em] uppercase font-medium whitespace-nowrap"
      :class="
        state === 'correct'
          ? 'text-[#d6ecdf]'
          : state === 'wrong'
            ? 'text-[#9b2c1f]'
            : 'text-[#0e5a31]'
      "
    >
      {{ tagText(state) }}
    </span>
  </button>
</template>
