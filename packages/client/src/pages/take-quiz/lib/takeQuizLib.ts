import type { Option, Question } from '@/entities/quiz'
import type { OptionState } from '../types/takeQuizTypes'

// ─── Scoring ──────────────────────────────────────────────────────────────────

export function scoreQuestion(q: Question, qPicks: string[]): boolean {
  const correctIds = new Set(q.payload.options.filter((o) => o.correct).map((o) => o.id))
  const pickedIds = new Set(qPicks)
  if (correctIds.size !== pickedIds.size) return false
  for (const id of correctIds) if (!pickedIds.has(id)) return false
  return true
}

export function optionState(option: Option, qPicks: string[]): OptionState {
  const picked = qPicks.includes(option.id)
  if (picked && option.correct) return 'correct'
  if (picked && !option.correct) return 'wrong'
  if (!picked && option.correct) return 'missed'
  return 'neutral'
}

// ─── Style helpers ────────────────────────────────────────────────────────────

export function optClass(state?: OptionState, picked?: boolean, locked?: boolean): string {
  const base =
    'w-full text-left grid grid-cols-[22px_1fr_auto] items-center gap-3.5 border rounded-[6px] cursor-pointer transition-all font-[inherit]'
  if (locked && state) {
    if (state === 'correct')
      return `${base} px-[18px] py-3.5 border-[#0e5a31] bg-[#157a44] text-white shadow-md`
    if (state === 'wrong')
      return `${base} px-[18px] py-3.5 border-[#c0392b] bg-[#fbeeed] text-[#9b2c1f] line-through decoration-[rgba(155,44,31,0.55)]`
    if (state === 'missed')
      return `${base} px-[18px] py-3.5 border-dashed border-[#0e5a31] border-2 bg-[#ecf6ef] text-[#0e5a31]`
    return `${base} px-[18px] py-3.5 border-[#e6e6e3] bg-white opacity-55`
  }
  if (picked) return `${base} px-[18px] py-3.5 border-[#0a0a0a] bg-black/[0.02] shadow-sm`
  return `${base} px-[18px] py-3.5 border-[#e6e6e3] bg-white hover:border-[#c8c8c2]`
}

export function tickClass(state?: OptionState, picked?: boolean, locked?: boolean): string {
  const base =
    'w-[18px] h-[18px] rounded-[4px] border grid place-items-center flex-shrink-0 transition-colors'
  if (locked && state) {
    if (state === 'correct') return `${base} bg-white border-white text-[#0e5a31]`
    if (state === 'wrong') return `${base} bg-[#c0392b] border-[#c0392b] text-white`
    if (state === 'missed')
      return `${base} bg-white border-dashed border-2 border-[#0e5a31] text-[#0e5a31]`
    return `${base} bg-white border-[#e6e6e3] text-transparent`
  }
  if (picked) return `${base} bg-[#0a0a0a] border-[#0a0a0a] text-white`
  return `${base} bg-white border-[#e6e6e3] text-transparent`
}

export function tagText(state: OptionState): string | null {
  if (state === 'correct') return 'Your answer · Correct'
  if (state === 'wrong') return 'Your answer · Incorrect'
  if (state === 'missed') return 'Correct answer (missed)'
  return null
}
