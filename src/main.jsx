import React from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { routes } from './routes'
import './styles.css'

// createBrowserRouter reads the address in the browser bar and shows the matching route.
const router = createBrowserRouter(routes)

createRoot(document.getElementById('root')).render(<RouterProvider router={router} />)
