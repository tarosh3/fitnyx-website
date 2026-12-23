export function Arrow({ angle = 0, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      style={{ transform: 'rotate(' + angle + 'deg)' }}
      aria-hidden="true"
    >
      <path d="M2 12h19m-8-8 8 8-8 8" />
    </svg>
  )
}
export function Bars() {
  return (
    <span className="bars" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  )
}
export function Access({ open, children = 'Get early access' }) {
  return (
    <button className="access" onClick={open}>
      {children}
      <Arrow angle={-45} />
    </button>
  )
}
