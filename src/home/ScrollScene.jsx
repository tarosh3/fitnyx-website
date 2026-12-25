import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

// Preserve the original desktop framing, but use a longer lens to limit keystone
// distortion when the phone is on the left or right of the viewport.
const viewHeight = 14 * Math.tan(Math.PI / 10)
const distance = 19

function preparePhone(model, display, frame) {
  // This GLB is Y-up with the screen facing -Z. Its source origin is at the
  // lower edge. Pivot around the body, excluding the rear camera bump.
  model.updateMatrixWorld(true)
  const bounds = new THREE.Box3().setFromObject(frame)
  const center = bounds.getCenter(new THREE.Vector3())
  const size = bounds.getSize(new THREE.Vector3())
  const pivot = new THREE.Group()
  model.position.sub(center)
  const upright = new THREE.Group()
  upright.add(model)
  upright.rotation.y = Math.PI
  upright.scale.setScalar(1 / size.y)
  pivot.add(upright)

  // Project a flat screen from positions instead of using the wallpaper atlas.
  const geometry = display.geometry
  geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox
  // The simulator omits the camera cutout. Keep it on the device, separate
  // from the original captures used by the full-size screenshot viewer.
  const width = max.x - min.x
  const radius = width * 0.045
  const offset = width * 0.109
  const pill = new THREE.Shape()
  pill.absarc(-offset, 0, radius, Math.PI / 2, (3 * Math.PI) / 2)
  pill.absarc(offset, 0, radius, -Math.PI / 2, Math.PI / 2)
  pill.closePath()
  const island = new THREE.Mesh(
    new THREE.ShapeGeometry(pill),
    new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false }),
  )
  island.rotation.y = Math.PI
  island.position.set((max.x + min.x) / 2, max.y - width * 0.078, min.z - 0.001)
  display.add(island)

  const { position } = geometry.attributes
  const uv = new THREE.BufferAttribute(new Float32Array(position.count * 2), 2)
  for (let i = 0; i < position.count; i++) {
    uv.setXY(
      i,
      (max.x - position.getX(i)) / (max.x - min.x),
      (position.getY(i) - min.y) / (max.y - min.y),
    )
  }
  geometry.setAttribute('uv', uv)
  return { pivot, aspect: (max.x - min.x) / (max.y - min.y) }
}

function disposeModel(model, originalScreenMaterial) {
  const geometries = new Set()
  const materials = new Set(
    originalScreenMaterial ? [originalScreenMaterial] : [],
  )
  const textures = new Set()

  model.traverse((object) => {
    if (!object.isMesh) return

    geometries.add(object.geometry)
    const meshMaterials = Array.isArray(object.material)
      ? object.material
      : [object.material]
    meshMaterials.forEach((material) => materials.add(material))
  })

  materials.forEach((material) => {
    for (const value of Object.values(material)) {
      if (value?.isTexture) textures.add(value)
    }
    material.dispose()
  })
  geometries.forEach((geometry) => geometry.dispose())
  textures.forEach((texture) => texture.dispose())
}

export default function ScrollScene({ trackRef, features, onReady }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const track = trackRef.current
    const viewport = canvas.parentElement

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
      })
    } catch {
      return
    }

    renderer.outputEncoding = THREE.sRGBEncoding
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.92
    renderer.physicallyCorrectLights = true

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      THREE.MathUtils.radToDeg(2 * Math.atan(viewHeight / (2 * distance))),
      1,
      0.1,
      100,
    )
    camera.position.z = distance

    const key = new THREE.SpotLight(0xffffff, 58, 25, Math.PI * 0.21, 0.5, 2)
    key.position.set(3, 6, 5)
    const rimLeft = new THREE.PointLight(0xe7fff3, 32, 18, 2)
    rimLeft.position.set(-4, 2, -2)
    const rimRight = new THREE.PointLight(0xedfff9, 13, 15, 2)
    rimRight.position.set(4, 3, 3)
    scene.add(new THREE.AmbientLight(0xffffff, 1.4), key, rimLeft, rimRight)

    const mobileViewport = window.matchMedia('(max-width: 900px)')
    const chapters = track.querySelector('.phone-chapters')
    const stage = track.querySelector('.phone-stage')
    const current = { x: 0, y: 0, rotationX: 0, rotationY: 0, rotationZ: 0 }
    const { clamp, lerp, smoothstep } = THREE.MathUtils
    const gltfLoader = new GLTFLoader()
    const imageLoader = new THREE.TextureLoader()

    let phone
    let screenMaterial
    let originalScreenMaterial
    let viewportActive = false
    let rendered = false
    let disposed = false
    let contextLost = false
    let frame = 0
    let previousTime = 0
    let swing = 0
    let scale = 1
    let screenAspect
    const fitted = new WeakSet()

    function resize() {
      const { width, height } = viewport.getBoundingClientRect()
      if (!width || !height) return

      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, mobileViewport.matches ? 1.5 : 2),
      )
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      swing = mobileViewport.matches ? 0 : camera.aspect * viewHeight * 0.225
      scale = viewHeight * (mobileViewport.matches ? 0.66 : 0.535)
      start()
    }

    function animate(time) {
      frame = 0
      if (!phone || !viewportActive || contextLost || disposed) return

      const travel = Math.max(0, chapters.offsetHeight - stage.offsetHeight)
      const stickyTop = Number.parseFloat(getComputedStyle(stage).top) || 0
      const progress = travel
        ? clamp((stickyTop - track.getBoundingClientRect().top) / travel, 0, 1)
        : 0
      const position = progress * (features.length - 1)
      const chapter = Math.floor(position)
      const step = chapter + smoothstep(position - chapter, 0.15, 0.85)
      const targetX = -Math.cos(step * Math.PI) * swing
      const targetRotation = -step * Math.PI * 2 - Math.atan(targetX / distance)
      const mobile = mobileViewport.matches
      const targetY = mobile ? 0 : -0.1 - Math.sin(step * Math.PI) * 0.23
      const targetTilt = 0.025 + Math.sin(step * Math.PI) * 0.15
      const now = time / 1000
      const elapsed = previousTime ? Math.min(now - previousTime, 0.05) : 0
      const damping = 1 - Math.exp(-(mobile ? 9 : 5) * elapsed)

      if (!rendered) {
        current.x = targetX
        current.rotationY = targetRotation
      }
      current.x = lerp(current.x, targetX, damping)
      current.y = lerp(current.y, targetY, damping)
      current.rotationY = lerp(current.rotationY, targetRotation, damping)
      current.rotationX = lerp(current.rotationX, targetTilt, damping)
      current.rotationZ = lerp(current.rotationZ, -targetX * 0.015, damping)
      phone.position.set(current.x, current.y, 0)
      phone.rotation.set(
        current.rotationX,
        current.rotationY,
        current.rotationZ,
      )
      phone.scale.setScalar(scale)

      // Change screens while the actual, damped rotation hides the front.
      const screen =
        textures[
          clamp(
            Math.round(-current.rotationY / (2 * Math.PI)),
            0,
            textures.length - 1,
          )
        ]
      if (screen.image?.naturalWidth && !fitted.has(screen)) {
        fitted.add(screen)
        const imageAspect =
          screen.image.naturalWidth / screen.image.naturalHeight
        // Clamp the thin outer margins to the display edge, without stretching the UI.
        screen.repeat.set(
          Math.max(1, screenAspect / imageAspect),
          Math.max(1, imageAspect / screenAspect),
        )
      }
      if (screenMaterial.map !== screen) {
        screenMaterial.map = screen
        screenMaterial.needsUpdate = true
      }

      renderer.render(scene, camera)
      if (!rendered && screen.image?.naturalWidth) {
        rendered = true
        onReady(true)
      }
      // Let the compositor handle the idle float. Only draw WebGL frames
      // while the phone is turning or an input/texture changes.
      const remaining = Math.max(
        Math.abs(current.x - targetX),
        Math.abs(current.y - targetY),
        Math.abs(current.rotationY - targetRotation),
        Math.abs(current.rotationX - targetTilt),
      )
      previousTime = remaining > 0.0005 ? now : 0
      if (previousTime) start()
    }

    function start() {
      if (!frame && phone && viewportActive && !contextLost && !disposed) {
        frame = requestAnimationFrame(animate)
      }
    }

    function stop() {
      cancelAnimationFrame(frame)
      frame = 0
      previousTime = 0
    }

    const resizeObserver = new ResizeObserver(resize)
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      viewportActive = entry.isIntersecting
      if (viewportActive) start()
      else stop()
    })
    window.addEventListener('scroll', start, { passive: true })
    resizeObserver.observe(viewport)
    visibilityObserver.observe(stage)
    resize()

    const textures = features.map(({ screen }) => {
      const texture = imageLoader.load(`/home/screen-${screen}.webp`, start)
      texture.encoding = THREE.sRGBEncoding
      texture.flipY = true
      texture.center.set(0.5, 0.5)
      texture.generateMipmaps = renderer.capabilities.isWebGL2
      texture.minFilter = texture.generateMipmaps
        ? THREE.LinearMipmapLinearFilter
        : THREE.LinearFilter
      texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4)
      texture.magFilter = THREE.LinearFilter
      return texture
    })

    gltfLoader.load(
      '/3d-models/iphone_17_pro_max_model.glb',
      ({ scene: model }) => {
        if (disposed) {
          disposeModel(model)
          return
        }

        const screenMesh = model.getObjectByName('Object_16')
        const frame = model.getObjectByName('Object_4')
        if (!screenMesh?.isMesh || !frame?.isMesh) {
          disposeModel(model)
          return
        }

        const { pivot, aspect } = preparePhone(model, screenMesh, frame)
        screenAspect = aspect
        phone = pivot
        originalScreenMaterial = screenMesh.material
        screenMaterial = new THREE.MeshBasicMaterial({
          map: textures[0],
          toneMapped: false,
        })
        screenMesh.material = screenMaterial
        scene.add(phone)
        start()
      },
    )

    function loseContext(event) {
      event.preventDefault()
      contextLost = true
      rendered = false
      stop()
      onReady(false)
    }

    function restoreContext() {
      contextLost = false
      start()
    }

    canvas.addEventListener('webglcontextlost', loseContext)
    canvas.addEventListener('webglcontextrestored', restoreContext)

    return () => {
      disposed = true
      stop()
      onReady(false)
      window.removeEventListener('scroll', start)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      canvas.removeEventListener('webglcontextlost', loseContext)
      canvas.removeEventListener('webglcontextrestored', restoreContext)
      if (phone) {
        screenMaterial.map = null
        disposeModel(phone, originalScreenMaterial)
      }
      textures.forEach((texture) => texture.dispose())
      renderer.dispose()
    }
  }, [trackRef, features, onReady])

  return (
    <div className="phone-canvas">
      <canvas ref={canvasRef} />
    </div>
  )
}
