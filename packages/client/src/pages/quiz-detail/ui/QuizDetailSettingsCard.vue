<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  IconDeviceFloppy,
  IconLock,
  IconLink,
  IconGlobe,
  IconInfoCircle,
} from '@tabler/icons-vue'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/shared/components/ui/card'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Textarea } from '@/shared/components/ui/textarea'
import { Switch } from '@/shared/components/ui/switch'
import { Label } from '@/shared/components/ui/label'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/components/ui/tooltip'
import type { Visibility, QuizMetaPatch } from '@/entities/quiz'

const props = defineProps<{
  title: string
  description: string
  visibility: Visibility
  showOthersAttempts: boolean
}>()

const emit = defineEmits<{
  save: [patch: QuizMetaPatch]
}>()

// Internal form state — initialized from props, updated independently
const formTitle = ref(props.title)
const formDescription = ref(props.description)
const formVisibility = ref<Visibility>(props.visibility)
const formShowOthersAttempts = ref(props.showOthersAttempts)

// Sync if parent reinitialises props (e.g. after load)
watch(
  () => props.title,
  (v) => { formTitle.value = v },
)
watch(
  () => props.description,
  (v) => { formDescription.value = v },
)
watch(
  () => props.visibility,
  (v) => { formVisibility.value = v },
)
watch(
  () => props.showOthersAttempts,
  (v) => { formShowOthersAttempts.value = v },
)

const visibilityOpts = [
  { value: 'private' as const, label: 'Private', tip: 'Only you can see and take this quiz.' },
  {
    value: 'unlisted' as const,
    label: 'Unlisted',
    tip: "Anyone with the link can take it. Won't appear in search.",
  },
  { value: 'public' as const, label: 'Public', tip: 'Discoverable by anyone. Anyone can take it.' },
]

const activeVisOpt = computed(() => visibilityOpts.find((o) => o.value === formVisibility.value)!)

function handleSave() {
  emit('save', {
    title: formTitle.value,
    description: formDescription.value,
    visibility: formVisibility.value,
    showOthersAttempts: formShowOthersAttempts.value,
  })
}
</script>

<template>
  <Card class="rounded-[6px] p-0 gap-0 mt-6">
    <CardHeader class="flex-row flex-wrap items-center justify-between px-4 sm:px-5.5 pt-4 sm:pt-4.5 pb-3 sm:pb-3.5 border-b gap-4">
      <div>
        <CardTitle class="text-[15px]">Settings</CardTitle>
        <CardDescription class="text-[12.5px] mt-0.5">Title, visibility, and analytics</CardDescription>
      </div>
      <Button size="sm" @click="handleSave">
        <IconDeviceFloppy :size="13" />
        Save
      </Button>
    </CardHeader>
    <CardContent class="p-5.5 flex flex-col gap-5">
      <!-- Title field -->
      <div class="grid gap-2 sm:gap-4 sm:grid-cols-[160px_1fr]">
        <Label class="text-[13.5px] font-medium sm:pt-2.25 text-[#0a0a0a]">Title</Label>
        <Input
          v-model="formTitle"
          class="text-[13.5px] text-[#0a0a0a]"
          placeholder="Give your quiz a name"
        />
      </div>

      <!-- Description field -->
      <div class="grid gap-2 sm:gap-4 sm:grid-cols-[160px_1fr]">
        <Label class="text-[13.5px] font-medium sm:pt-2.25 text-[#0a0a0a] gap-1.5">
          Description
          <Tooltip>
            <TooltipTrigger as-child>
              <button
                type="button"
                class="w-4.5 h-4.5 rounded-full border border-[#e6e6e3] bg-transparent text-[#a1a1aa] grid place-items-center hover:text-[#0a0a0a] hover:border-[#3f3f46] cursor-default"
                aria-label="Description info"
              >
                <IconInfoCircle :size="11" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">Shown to people before they start the quiz. Optional.</TooltipContent>
          </Tooltip>
        </Label>
        <Textarea
          v-model="formDescription"
          class="text-[13.5px] text-[#0a0a0a] resize-y min-h-18"
          placeholder="A short summary…"
        />
      </div>

      <!-- Visibility field -->
      <div class="grid gap-2 sm:gap-4 sm:grid-cols-[160px_1fr]">
        <Label class="text-[13.5px] font-medium sm:pt-2.25 text-[#0a0a0a] gap-1.5">
          Visibility
          <Tooltip>
            <TooltipTrigger as-child>
              <button
                type="button"
                class="w-4.5 h-4.5 rounded-full border border-[#e6e6e3] bg-transparent text-[#a1a1aa] grid place-items-center hover:text-[#0a0a0a] hover:border-[#3f3f46] cursor-default"
                aria-label="Visibility info"
              >
                <IconInfoCircle :size="11" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">{{ activeVisOpt.tip }}</TooltipContent>
          </Tooltip>
        </Label>
        <div class="flex flex-col gap-1.5">
          <!-- Segmented control -->
          <div class="flex border border-[#e6e6e3] rounded-[6px] overflow-hidden bg-[#f7f7f6]">
            <button
              v-for="opt in visibilityOpts"
              :key="opt.value"
              type="button"
              class="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-[13px] font-medium border-r border-[#e6e6e3] last:border-r-0 transition-colors cursor-pointer"
              :class="
                formVisibility === opt.value
                  ? 'bg-white text-[#0a0a0a] shadow-sm'
                  : 'bg-transparent text-[#71717a] hover:bg-[#f3f3f1] hover:text-[#0a0a0a]'
              "
              :aria-checked="formVisibility === opt.value"
              @click="formVisibility = opt.value"
            >
              <IconLock v-if="opt.value === 'private'" :size="13" />
              <IconLink v-else-if="opt.value === 'unlisted'" :size="14" />
              <IconGlobe v-else :size="14" />
              {{ opt.label }}
            </button>
          </div>
          <p class="text-[12px] text-[#71717a] m-0">{{ activeVisOpt.tip }}</p>
        </div>
      </div>

      <!-- Attempt analytics toggle -->
      <div class="grid gap-2 sm:gap-4 sm:grid-cols-[160px_1fr]">
        <Label class="text-[13.5px] font-medium sm:pt-2.25 text-[#0a0a0a] gap-1.5">
          Analytics
          <Tooltip>
            <TooltipTrigger as-child>
              <button
                type="button"
                class="w-4.5 h-4.5 rounded-full border border-[#e6e6e3] bg-transparent text-[#a1a1aa] grid place-items-center hover:text-[#0a0a0a] hover:border-[#3f3f46] cursor-default"
                aria-label="Analytics info"
              >
                <IconInfoCircle :size="11" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">
              Lets you see scores and answer breakdowns from everyone who takes this quiz.
            </TooltipContent>
          </Tooltip>
        </Label>
        <div
          class="flex items-center justify-between gap-4 px-4 py-3 bg-[#f7f7f6] border border-[#e6e6e3] rounded-[6px] transition-opacity"
          :class="formVisibility === 'private' ? 'opacity-50' : ''"
        >
          <div class="flex flex-col gap-[3px]">
            <span class="text-[13.5px] font-medium text-[#0a0a0a]">See other people's attempts</span>
            <span class="text-[12px] text-[#71717a]">
              {{
                formVisibility === 'private'
                  ? 'Unavailable while the quiz is private.'
                  : 'Collect anonymized scores and answer stats from takers.'
              }}
            </span>
          </div>
          <Switch
            :checked="formShowOthersAttempts && formVisibility !== 'private'"
            :disabled="formVisibility === 'private'"
            @update:checked="formShowOthersAttempts = $event"
          />
        </div>
      </div>
    </CardContent>
  </Card>
</template>
