import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/style.css'
import './styles/landing.css'
import App from './App.jsx'

// createRoot replaces the prerendered page, but leaves its head behind.
// Give React sole ownership of the route metadata across client navigations.
document.head.querySelectorAll([
  'title',
  'link[rel="canonical"]',
  'meta[name="description"]',
  'meta[name="keywords"]',
  'meta[name="robots"]',
  'meta[name^="twitter:"]',
  'meta[property^="og:"]',
  'meta[property^="article:"]',
  'script[type="application/ld+json"]',
].join(',')).forEach((tag) => tag.remove())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
