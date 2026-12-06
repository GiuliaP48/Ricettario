import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { createBrowserRouter, RouterProvider } from 'react-router'
import MainLayout from './layouts/MainLayout.tsx'
import HomePage from './pages/HomePage.tsx'
import NewRecipePage from './pages/NewRecipePage.tsx'
import RecipePage from './pages/RecipePage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'
import WeekProvider from './context/WeekContext.tsx'

const router = createBrowserRouter([
  {
    // MainLayout -->  l'intestazione uguale per tutte le pagine
    element: <MainLayout />,
    children: [
      // le pagine compaiono dentro MainLayout, al posto di <Outlet />
      { path: '/', element: <HomePage /> },
      { path: '/recipe/new', element: <NewRecipePage /> },
      { // :id --> l'id della ricetta (lo leggo con useParams)
        path: '/recipe/:id', element: <RecipePage />
      },
      { // * --> qualsiasi indirizzo che non è tra quelli sopra
        path: '*', element: <NotFoundPage />
      },
    ]
  }
])


createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* WeekProvider --> dà la settimana all'intestazione e a tutte le pagine che ne hanno bisogno (HomePage e RecipePage) */}
    <WeekProvider>
      <RouterProvider router={router} />
    </WeekProvider>
  </StrictMode>,
)