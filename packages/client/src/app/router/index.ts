import { createRouter, createWebHistory } from 'vue-router'

// ---------------------------------------------------------------------------
// Route auth states
// 'required' — signed-in users only
// 'guest'    — signed-out users only
// 'public'   — anyone
// ---------------------------------------------------------------------------
type RouteAuth = 'required' | 'guest' | 'public'

declare module 'vue-router' {
  interface RouteMeta {
    auth?: RouteAuth
    /** Override the default redirect for this route. */
    authRedirect?: string
  }
}

// Default redirect targets — override per-route with meta.authRedirect
const defaultRedirects: Record<'authenticated' | 'unauthenticated', string> = {
  unauthenticated: '/', // auth-required route + not signed in → here
  authenticated: '/',   // guest-only route + signed in → here
}

// ---------------------------------------------------------------------------

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/pages/home').then(({ HomeView }) => HomeView),
      meta: { auth: 'public' },
    },
    {
      path: '/quiz/:id',
      name: 'quiz-detail',
      component: () => import('@/pages/quiz-detail').then(({ QuizDetailView }) => QuizDetailView),
      meta: { auth: 'required' },
    },
    {
      path: '/quiz/:id/take',
      name: 'take-quiz',
      component: () => import('@/pages/take-quiz').then(({ TakeQuizView }) => TakeQuizView),
      meta: { auth: 'public' },
    },
  ],
})

/** Wait for the Clerk instance that clerkPlugin sets on window after init. */
function waitForClerk(): Promise<void> {
  return new Promise((resolve) => {
    if (window.Clerk?.loaded) return resolve()
    const interval = setInterval(() => {
      if (window.Clerk?.loaded) { clearInterval(interval); resolve() }
    }, 50)
  })
}

router.beforeEach(async (to) => {
  const auth = to.meta.auth ?? 'public'
  if (auth === 'public') return true

  await waitForClerk()

  const isSignedIn = !!window.Clerk?.user

  if (auth === 'required' && !isSignedIn) {
    return { path: to.meta.authRedirect ?? defaultRedirects.unauthenticated }
  }

  if (auth === 'guest' && isSignedIn) {
    return { path: to.meta.authRedirect ?? defaultRedirects.authenticated }
  }
})

export default router
