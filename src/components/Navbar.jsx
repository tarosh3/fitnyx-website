import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import Brand from './Brand'
import LandingIcon from './LandingIcon'

const links = [
  { label: 'Features', to: '/#phone-scroll' },
  { label: 'Goals', to: '/#goals-s' },
  { label: 'Pricing', to: '/#price-s' },
  { label: 'FAQ', to: '/#faq-s' },
  { label: 'Blog', to: '/blog' },
]

export default function Navbar({ onPreReg }) {
  const [scrolled, setScrolled] = useState(() => window.scrollY > 20)
  const [menuLocation, setMenuLocation] = useState(null)
  const { key } = useLocation()
  const menuOpen = menuLocation === key
  const menuButton = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fit-header${scrolled || menuOpen ? ' fit-header--solid' : ''}`}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && menuOpen) {
          setMenuLocation(null)
          menuButton.current?.focus()
        }
      }}
    >
      <nav className="fit-shell fit-nav" aria-label="Main navigation">
        <Brand />
        <button
          ref={menuButton}
          type="button"
          className="fit-menu-button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="fit-nav-links"
          onClick={() => setMenuLocation(menuOpen ? null : key)}
        >
          <LandingIcon name={menuOpen ? 'close' : 'menu'} size={24} />
        </button>
        <ul id="fit-nav-links" className={`fit-nav-links${menuOpen ? ' fit-nav-links--open' : ''}`}>
          {links.map(({ to, label }) => (
            <li key={to}>
              {to.includes('#') ? (
                <NavLink to={to} aria-current={false} onClick={() => setMenuLocation(null)}>{label}</NavLink>
              ) : (
                <NavLink to={to} onClick={() => setMenuLocation(null)}>{label}</NavLink>
              )}
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="fit-button fit-nav-cta"
          onClick={() => { setMenuLocation(null); onPreReg() }}
        >
          Early access <LandingIcon name="diagonal" size={15} />
        </button>
      </nav>
    </header>
  )
}
