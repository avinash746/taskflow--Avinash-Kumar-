import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/globals.css'

// Pure in-memory mock — no service worker, no browser permissions needed
import { setupMocks } from './lib/mocks/setup'
setupMocks()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
