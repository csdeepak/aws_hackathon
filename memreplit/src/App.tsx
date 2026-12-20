import { MotionConfig } from 'motion/react'
import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { Shell } from './components/Shell'
import { ApiProvider } from './lib/api'
import { ThemeProvider } from './lib/theme'

const Home = lazy(() => import('./pages/Home'))
const CreateRecord = lazy(() => import('./pages/CreateRecord'))
const CreateProcessing = lazy(() => import('./pages/CreateProcessing'))
const Recipes = lazy(() => import('./pages/Recipes'))
const RecipePage = lazy(() => import('./pages/Recipe'))
const Review = lazy(() => import('./pages/Review'))
const ShowAmma = lazy(() => import('./pages/ShowAmma'))
const Replicate = lazy(() => import('./pages/Replicate'))
const Evidence = lazy(() => import('./pages/Evidence'))
const NotFound = lazy(() => import('./pages/NotFound'))

function Page({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-5 py-16" aria-busy="true" aria-label="Loading">
          <div className="skeleton h-10 w-1/3" />
          <div className="skeleton mt-4 h-5 w-2/3" />
        </div>
      }
    >
      {children}
    </Suspense>
  )
}

const router = createBrowserRouter([
  {
    element: <Shell />,
    children: [
      { path: '/', element: <Page><Home /></Page> },
      // Part 1 · Create a recipe
      { path: '/create', element: <Page><CreateRecord /></Page> },
      { path: '/create/:jobId', element: <Page><CreateProcessing /></Page> },
      // Part 2 · Replicate a recipe
      { path: '/replicate', element: <Page><Recipes intent="replicate" /></Page> },
      { path: '/recipes', element: <Page><Recipes /></Page> },
      { path: '/recipes/:id', element: <Page><RecipePage /></Page> },
      { path: '/recipes/:id/review', element: <Page><Review /></Page> },
      { path: '/recipes/:id/show-amma', element: <Page><ShowAmma /></Page> },
      { path: '/recipes/:id/cook', element: <Page><Replicate /></Page> },
      { path: '/recipes/:id/evidence', element: <Page><Evidence /></Page> },
      { path: '*', element: <Page><NotFound /></Page> },
    ],
  },
])

export default function App() {
  return (
    <ThemeProvider>
      <ApiProvider>
        <MotionConfig reducedMotion="user">
          <RouterProvider router={router} />
        </MotionConfig>
      </ApiProvider>
    </ThemeProvider>
  )
}
