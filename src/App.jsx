import { useState, useEffect, lazy, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import Header from './home/Header'
import SignupDialog from './home/SignupDialog'
import Footer from './home/Footer'
import './home/home.css'
import './home/menu.css'
import './home/footer.css'
import './home/intro.css'

const PolicyPage = lazy(() => import('./pages/PolicyPage'))
const Home = lazy(() => import('./pages/Home'))
const Blog = lazy(() => import('./pages/Blog'))
const BlogPost = lazy(() => import('./pages/BlogPost'))
const About = lazy(() => import('./pages/About'))
const Filo = lazy(() => import('./pages/Filo'))
const BlogDraft = lazy(() => import('./pages/BlogDraft'))
const Help = lazy(() => import('./pages/Help'))
const MissingPage = lazy(() => import('./pages/StatusPage'))
const EmailConfirmed = lazy(() => import('./pages/EmailConfirmed'))

export default function App() {
  const [modalOpen, setModalOpen] = useState(false)
  const location = useLocation()

  const openPreReg = () => setModalOpen(true)
  const closePreReg = () => setModalOpen(false)

  // Scroll to top on route change
  useEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname, location.hash, location.key])

  return (
    <HelmetProvider>
      <a className="fit-skip" href="#main-content">Skip to content</a>
      <div className="fn">
        <Header open={openPreReg} />
        <SignupDialog isOpen={modalOpen} onClose={closePreReg} />
      </div>

      <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Home openPreReg={openPreReg} />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/blog-draft" element={<BlogDraft key={location.hash} />} />
        <Route path="/help" element={<Help key={location.key + location.hash} />} />
        <Route path="/about" element={<About open={openPreReg} />} />
        <Route path="/filo" element={<Filo open={openPreReg} />} />
        <Route path="/email-confirmed" element={<EmailConfirmed />} />
        <Route path="*" element={<MissingPage />} />
        {['privacy-policy', 'terms-of-service', 'delete-account'].map(slug => (
          <Route key={slug} path={'/' + slug} element={<PolicyPage key={slug} slug={slug} />} />
        ))}
      </Routes>
      {/* Waits for the page above it, so it never shows alone at the top. */}
      <div className="fn">
        <Footer open={openPreReg} />
      </div>
      </Suspense>
    </HelmetProvider>
  )
}
