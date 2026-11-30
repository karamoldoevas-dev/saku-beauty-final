import React from 'react'
import { createRoot } from 'react-dom/client'
import LuxApp from './LuxApp.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import './lux.css'

// Сайт SAKU BEAUTY (дизайн «Люкс»). Главная страница — index.html, админ-панель — admin.html.
createRoot(document.getElementById('root')).render(<ErrorBoundary><LuxApp /></ErrorBoundary>)
