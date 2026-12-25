import { Component } from 'react'
import { StatusPage } from './StatusPage'

/** Shows a message when a page can't load, where React would clear the screen. */
export default class PageBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    // The intro isn't coming to lift the dark screen index.html put up.
    document.documentElement.classList.remove('intro-pending')
  }

  componentDidUpdate({ page }) {
    if (this.state.failed && page !== this.props.page)
      this.setState({ failed: false })
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <StatusPage
        retry
        label="Loading problem"
        first="Page"
        accent="didn’t load"
        message="Check your connection, then try again."
      />
    )
  }
}
