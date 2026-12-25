import { useState, useEffect, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import Header from './home/Header'
import SignupDialog from './home/SignupDialog'
import Footer from './home/Footer'
import './home/home.css'
import './home/menu.css'
import './home/footer.css'
import './home/intro.css'
import lazyPage from './pages/lazyPage'
import PageBoundary from './pages/PageBoundary'
import MissingPage from './pages/StatusPage'

const PolicyPage = lazyPage(() => import('./pages/PolicyPage'))
const Home = lazyPage(() => import('./pages/Home'))
const Blog = lazyPage(() => import('./pages/Blog'))
const BlogPost = lazyPage(() => import('./pages/BlogPost'))
const About = lazyPage(() => import('./pages/About'))
const Filo = lazyPage(() => import('./pages/Filo'))
const BlogDraft = lazyPage(() => import('./pages/BlogDraft'))
const Help = lazyPage(() => import('./pages/Help'))
const EmailConfirmed = lazyPage(() => import('./pages/EmailConfirmed'))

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

      <PageBoundary page={location.key}>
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
      </PageBoundary>
    </HelmetProvider>
  )
}
