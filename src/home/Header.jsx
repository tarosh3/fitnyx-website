import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Links from './Links'
import Menu from './Menu'
import { Access } from './ui'
import useReducedMotion from './useReducedMotion'

export default function Header({ open }) {
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState('closed')
  const button = useRef(null)
  const menu = phase !== 'closed' && phase !== 'closing'
  const [solid, setSolid] = useState(() => scrollY > 40)
  useEffect(() => {
    const scroll = () => setSolid(scrollY > 40)
    addEventListener('scroll', scroll, { passive: true })
    return () => removeEventListener('scroll', scroll)
  }, [])
  const close = () => {
    if (phase === 'open') setPhase(reduced ? 'closed' : 'closing')
  }
  return (
    <header
      className={(solid ? 'solid' : '') + (menu ? ' opened' : '')}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || phase !== 'open') return
        close()
        button.current.focus()
      }}
    >
      <Link aria-label="FitNyx home" to="/" onClick={close}>
        <img className="logo" src="/home/wordmark.svg" alt="FitNyx" />
      </Link>
      <Links />
      <Access
        open={() => {
          close()
          open()
        }}
      />
      <button
        aria-label={menu ? 'Close navigation' : 'Open navigation'}
        aria-controls="navigation"
        className="menu"
        aria-expanded={menu}
        ref={button}
        onClick={() => (phase === 'open' ? close() : setPhase('open'))}
      >
        <span />
        <span />
      </button>
      {phase !== 'closed' && (
        <Menu phase={phase} setPhase={setPhase} reduced={reduced} />
      )}
    </header>
  )
}
