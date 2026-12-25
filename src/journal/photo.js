const LONGEST = 1800

/**
 * Shrink a phone photo before sending it. Redrawing it also leaves out what
 * the camera hid in the file, such as where it was taken.
 */
export async function preparePhoto(file) {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const scale = Math.min(
      1,
      LONGEST / Math.max(image.naturalWidth, image.naturalHeight),
    )
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.naturalWidth * scale)
    canvas.height = Math.round(image.naturalHeight * scale)
    const context = canvas.getContext('2d')
    // JPG has no transparency.
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return await new Promise((done, fail) =>
      canvas.toBlob(
        (blob) => (blob ? done(blob) : fail(new Error('Empty photo'))),
        'image/jpeg',
        0.84,
      ),
    )
  } finally {
    URL.revokeObjectURL(url)
  }
}
