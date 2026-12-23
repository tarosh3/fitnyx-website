import { Link } from 'react-router-dom'

export default function Brand() {
  return (
    <Link to="/" className="fit-brand" aria-label="FitNyx home">
      <img src="/favicon.png?v=3" width="38" height="38" alt="" />
      <span>Fit<span>Nyx</span></span>
    </Link>
  )
}
