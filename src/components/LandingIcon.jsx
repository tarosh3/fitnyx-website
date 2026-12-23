const paths = {
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  diagonal: <path d="M6 18 18 6M8 6h10v10" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  check: <path d="m5 12 4 4L19 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  menu: <path d="M4 8h16M4 16h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  phone: <><rect x="6" y="3" width="12" height="18" rx="2" /><path d="M11 17h2" /></>,
  coach: <><path d="M10 2c0 5-3 8-8 8 5 0 8 3 8 8 0-5 3-8 8-8-5 0-8-3-8-8ZM19 13c0 2.8-1.2 4-4 4 2.8 0 4 1.2 4 4 0-2.8 1.2-4 4-4-2.8 0-4-1.2-4-4Z" /></>,
  workout: <><path d="m6.5 17.5 11-11M4 16l4 4M16 4l4 4m-4-6 6 6M2 16l6 6M7 13l4 4m2-10 4 4" /></>,
  nutrition: <><path d="M20.5 3.5c-8.5-.5-15 3-15 9.5a5 5 0 0 0 5 5c6.5 0 10-6.5 10-14.5ZM4 20l9-9" /></>,
  progress: <><path d="M3 3v17h18M7 15l4-4 4 2 5-6m-4 0h4v4" /></>,
  offline: <><path d="m3 3 18 18M2 8.8a17 17 0 0 1 3.5-2.1M9.8 5.2A17 17 0 0 1 22 8.8M5 12a11 11 0 0 1 4.5-2.4m5 .1A11 11 0 0 1 19 12m-11 3a6 6 0 0 1 4-1.5m0 4.5h.01" /></>,
}

export default function LandingIcon({ name, size = 20, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}
