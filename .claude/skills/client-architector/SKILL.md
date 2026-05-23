---
name: client-architector
description: Use this skill when creating new files, implementing new functionality, or refactoring existing code in a Vue + TypeScript / FSD v2 project. Skip for pure styling tweaks or small single-file fixes. 
---
# Architecture

This project follows [Feature-Sliced Design (FSD)](https://feature-sliced.design/) v2.

---

## Layers

Layers are ordered by dependency direction — lower layers cannot import from higher ones.

```
app        — global setup, router, providers
pages      — route-level components (one slice per route)
widgets    — self-contained composite UI blocks (reused across pages)
features   — user-facing interactions that change entity state (e.g. create-quiz, delete-quiz); create a slice here when an interaction has its own UI, validation, or side-effects complex enough to isolate
entities   — business domain: types, API calls, config
shared     — framework-agnostic: UI kit, utilities, API client
```

Each layer contains **slices** (e.g. `entities/quiz`, `pages/home`).
Each slice contains **segments**.

---

## Segments

Every slice may contain any of these segment folders:

| Segment   | Contents                                               |
|-----------|--------------------------------------------------------|
| `ui/`     | Vue components (`.vue` files)                          |
| `model/`  | Composables — reactive state and business logic        |
| `api/`    | Pure async functions — fetch calls, no Vue reactivity  |
| `types/`  | TypeScript interfaces and types                        |
| `config/` | Constants, endpoint URL strings, static configuration  |
| `lib/`    | Pure utility/helper functions (non-reactive)           |

**Rules:**
- All segments are **folders** — never flat files like `types.ts` or `config.ts`
- Create a segment only when needed — no empty folders
- Each slice exposes a single **`index.ts`** as its public API

---

## Naming Convention

Every file inside a segment folder must **extend the slice name**:

```
✅  entities/quiz/api/quizApi.ts
✅  entities/quiz/types/quizTypes.ts
✅  entities/quiz/config/quizConfig.ts
✅  pages/home/model/useHomeQuizList.ts
✅  pages/home/ui/HomeFeaturedCard.vue
✅  widgets/AppLayout/ui/AppLayout.vue

❌  entities/quiz/api/api.ts
❌  pages/home/model/useList.ts
❌  pages/home/ui/FeaturedCard.vue
```

`index.ts` and `@x/` files are the only exceptions — `index.ts` is always generic, and `@x/` files are named after their **consumer** (not the owning slice) to make the dependency explicit:

```
✅  entities/quiz/@x/entitiesAttempt.ts   ← named after the consumer (entities/attempt)
❌  entities/quiz/@x/quizAttempt.ts       ← named after the owning slice
```

---

## Import Rules

- Always import from a slice's **`index.ts`** — never from deep internal paths:

```ts
✅  import { Quiz, fetchQuizzes } from '@/entities/quiz'
❌  import { Quiz } from '@/entities/quiz/types/quizTypes'
```

  The only exception is `@x/` — cross-slice imports explicitly go through the dedicated `@x` entry, not `index.ts`.

- A slice may only import from **lower layers**:

```
pages     → can import from widgets, entities, shared
widgets   → can import from entities, shared
entities  → can import from shared
shared    → cannot import from any other layer
```

- **Cross-slice imports** (importing from another slice in the same layer) are discouraged. If two slices in the same layer need to share something, that thing likely belongs in a lower layer. Cross-slice imports are acceptable when there is a clear, legitimate reason and no better alternative — but they should be rare and deliberate.

  When a cross-import is justified, the exporting slice declares a **separate public API just for that consumer** using the `@x` notation, instead of exposing it through the main `index.ts`:

  ```
  entities/quiz/
  ├── @x/
  │   └── entitiesAttempt.ts   ← public API exposed only for entities/attempt
  └── index.ts                  ← public API for all other layers
  ```

  ```ts
  // entities/attempt/api/attemptApi.ts
  // ✅ imports from the dedicated @x entry, not the main index
  import type { Quiz } from '@/entities/quiz/@x/entitiesAttempt'
  ```

  This keeps cross-imports explicit and traceable — the exporting slice controls exactly what it exposes to whom, and consumers never reach into internals.

- Within a single slice, sub-components may import siblings directly
  (e.g. `HomeView.vue` imports `./HomeFeaturedCard.vue`) — no need to go through `index.ts`.

---

## Navigation

Route paths are defined once in `shared/config/routes/routes.ts` as pure path-builder functions and imported wherever navigation is needed. No component or composable hardcodes a route string directly.

Route paths live in `shared/config/` (not `shared/lib/`) because they are static constants, not utility functions — the same reason API endpoint strings live in `entities/<name>/config/`.

```ts
// shared/config/routes/routes.ts
export const ROUTES = {
  home: () => '/',
  quiz: (id: number) => `/quiz/${id}`,
  takeQuiz: (id: number) => `/quiz/${id}/take`,
} as const
```

```ts
// anywhere in pages / widgets
import { ROUTES } from '@/shared/config/routes'

router.push(ROUTES.quiz(q.id))
```

**Why shared?** Route paths have no business logic and are needed across all layers — pages, widgets, and potentially entities. Keeping them in `shared/lib/routes/` makes them available everywhere without creating cross-layer dependencies.

**Special layers — `shared/` and `app/`:** These two layers are structural, not slice-based, so the segment and naming conventions above are preferred but not required. `shared/` has no domain slice names to extend, and `app/` is a single wiring point. Use judgment — follow the conventions where they add clarity, skip them where they produce noise (e.g. `sharedApi.ts` adds nothing over `api.ts` in a folder that is already called `shared/lib/api/`).

---

## Guiding Principles

1. **Don't abstract without a clear boundary** — if a feature is used in one place, keep it there.
2. **Composables are thin** — they wrap API calls in reactive state; they don't contain fetch logic themselves.
3. **API functions are pure** — no `ref`, no `reactive`, just `async/await` returning typed data.
4. **Public API only** — consumers depend on `index.ts`, never on internals. Internals are free to change.