import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const assetRoot = import.meta.env.BASE_URL

function normalizeScreenUVs(mesh) {
  const uv = mesh.geometry.attributes.uv
  let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity

  for (let index = 0; index < uv.count; index++) {
    const u = uv.getX(index)
    const v = uv.getY(index)
    minU = Math.min(minU, u)
    maxU = Math.max(maxU, u)
    minV = Math.min(minV, v)
    maxV = Math.max(maxV, v)
  }

  const rangeU = maxU - minU || 1
  const rangeV = maxV - minV || 1
  for (let index = 0; index < uv.count; index++) {
    uv.setXY(index, (uv.getX(index) - minU) / rangeU, (uv.getY(index) - minV) / rangeV)
  }
  uv.needsUpdate = true
}

function disposeModel(model, originalScreenMaterial) {
  const geometries = new Set()
  const materials = new Set(originalScreenMaterial ? [originalScreenMaterial] : [])
  const textures = new Set()

  model.traverse((object) => {
    if (!object.isMesh) return

    geometries.add(object.geometry)
    const meshMaterials = Array.isArray(object.material) ? object.material : [object.material]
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
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    } catch {
      return
    }

    renderer.outputEncoding = THREE.sRGBEncoding
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.2

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100)
    camera.position.z = 7

    const key = new THREE.SpotLight(0xffffff, 30, 20, Math.PI * 0.15, 0.3, 1.5)
    key.position.set(3, 6, 5)
    const rimGreen = new THREE.PointLight(0x61c894, 8, 18)
    rimGreen.position.set(-4, 2, -2)
    const rimMint = new THREE.PointLight(0x3dffd4, 5, 15)
    rimMint.position.set(4, 3, 3)
    scene.add(new THREE.AmbientLight(0xffffff, 0.35), key, rimGreen, rimMint)

    const mobileViewport = window.matchMedia('(max-width: 900px)')
    const chapters = track.querySelector('.fit-rotation-chapters')
    const stage = track.querySelector('.fit-rotation-stage')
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
    let scale = 0.6

    function resize() {
      const { width, height } = viewport.getBoundingClientRect()
      if (!width || !height) return

      renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobileViewport.matches ? 1.5 : 2))
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      swing = mobileViewport.matches ? 0 : Math.min(2.2, camera.aspect * 1.02)
      scale = mobileViewport.matches ? 0.74 : 0.6
    }

    function animate(time) {
      frame = 0
      if (!phone || !viewportActive || contextLost || disposed) return

      const travel = Math.max(0, chapters.offsetHeight - stage.offsetHeight)
      const stickyTop = Number.parseFloat(getComputedStyle(stage).top) || 0
      const progress = travel ? clamp((stickyTop - track.getBoundingClientRect().top) / travel, 0, 1) : 0
      const position = progress * (features.length - 1)
      const chapter = Math.floor(position)
      const step = chapter + smoothstep(position - chapter, 0.15, 0.85)
      const targetX = -Math.cos(step * Math.PI) * swing
      const mobile = mobileViewport.matches
      const now = time / 1000
      const elapsed = previousTime ? Math.min(now - previousTime, 0.05) : 0
      const damping = 1 - Math.exp(-(mobile ? 9 : 5) * elapsed)

      if (!rendered) {
        current.x = targetX
        current.rotationY = -step * Math.PI * 2 - targetX * 0.06
      }
      current.x = lerp(current.x, targetX, damping)
      current.y = lerp(current.y, mobile ? 0 : -0.1 - Math.sin(step * Math.PI) * 0.5, damping)
      current.rotationY = lerp(current.rotationY, -step * Math.PI * 2 - targetX * 0.06, damping)
      current.rotationX = lerp(current.rotationX, 0.08 + Math.sin(step * Math.PI) * 0.15, damping)
      current.rotationZ = lerp(current.rotationZ, -targetX * 0.015, damping)
      phone.position.set(current.x, current.y + Math.sin(now / 4) * 0.025, 0)
      phone.rotation.set(current.rotationX, current.rotationY, current.rotationZ)
      phone.scale.setScalar(scale)

      const screen = textures[Math.round(step)]
      if (screenMaterial.map !== screen) {
        screenMaterial.map = screen
        screenMaterial.needsUpdate = true
      }

      renderer.render(scene, camera)
      if (!rendered && screen.image?.naturalWidth) {
        rendered = true
        onReady(true)
      }
      previousTime = now
      frame = requestAnimationFrame(animate)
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
    resizeObserver.observe(viewport)
    visibilityObserver.observe(stage)
    resize()

    const textures = features.map(({ screen }) => {
      const texture = imageLoader.load(`${assetRoot}assets/landing/screen-${screen}.webp`)
      texture.encoding = THREE.sRGBEncoding
      texture.flipY = false
      texture.center.set(0.5, 0.5)
      texture.rotation = Math.PI / 2
      texture.repeat.x = -1
      texture.generateMipmaps = renderer.capabilities.isWebGL2
      texture.minFilter = texture.generateMipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter
      texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4)
      texture.magFilter = THREE.LinearFilter
      return texture
    })

    gltfLoader.load(`${assetRoot}3d-models/iphone 17_4.glb`, ({ scene: model }) => {
      if (disposed) {
        disposeModel(model)
        return
      }

      let screenMesh
      model.traverse((part) => {
        if (!part.isMesh) return

        if (part.material.name === 'Screen_BG') screenMesh = part
        if (part.material.name === 'Screen_Glass') {
          part.material.transparent = true
          part.material.opacity = 0.08
        }
      })
      if (!screenMesh) {
        disposeModel(model)
        return
      }

      normalizeScreenUVs(screenMesh)
      originalScreenMaterial = screenMesh.material
      screenMaterial = new THREE.MeshBasicMaterial({ map: textures[0], toneMapped: false })
      screenMesh.material = screenMaterial
      phone = model
      scene.add(phone)
      start()
    })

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
    <div className="fit-rotation-canvas">
      <canvas ref={canvasRef} />
    </div>
  )
}
