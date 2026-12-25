/**
 * Opens a pop-up with the focus on the pop-up itself. Left alone, the browser
 * focuses the close button, and Safari draws a ring around it even after a tap.
 */
export default function openDialog(node) {
  node.tabIndex = -1
  node.showModal()
  node.focus({ preventScroll: true })
}
