import React from 'react'
import { createRoot } from 'react-dom/client'
import AdminApp from './AdminApp.jsx'
import ErrorBoundary from '../lux/components/ErrorBoundary.jsx'
import './admin.css'

// Админ-панель — отдельная страница сайта: /admin.html
createRoot(document.getElementById('root')).render(<ErrorBoundary><AdminApp /></ErrorBoundary>)
