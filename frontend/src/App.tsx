import { MotionConfig } from 'motion/react'
import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { Shell } from './components/Shell'
import { ApiProvider } from './lib/api'
import { ThemeProvider } from './lib/theme'

const Home = lazy(() => import('./pages/Home'))
const Create = lazy(() => import('./pages/Create'))
const Library = lazy(() => import('./pages/Library'))
const RecipePage = lazy(() => import('./pages/Recipe'))
const CookAlong = lazy(() => import('./pages/CookAlong'))
const Evidence = lazy(() => import('./pages/Evidence'))
const DesignLab = lazy(() => import('./pages/DesignLab'))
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
      { path: '/create', element: <Page><Create /></Page> },
      { path: '/create/:jobId', element: <Page><Create /></Page> },
      { path: '/library', element: <Page><Library /></Page> },
      { path: '/recipes/:id', element: <Page><RecipePage /></Page> },
      { path: '/recipes/:id/cook', element: <Page><CookAlong /></Page> },
      { path: '/recipes/:id/evidence', element: <Page><Evidence /></Page> },
      { path: '/design', element: <Page><DesignLab /></Page> },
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
