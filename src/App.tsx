import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

export default function App() {
  const mountRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const [isDragging, setIsDragging] = useState<boolean>(false)
  const rotationRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const mouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })

  useEffect(() => {
    // Scene setup
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x1a1a2e)
    sceneRef.current = scene

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    )
    camera.position.set(0, 0, 8)
    cameraRef.current = camera

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(window.innerWidth, window.innerHeight)
    rendererRef.current = renderer

    // Make sure the mount is ready before appending
    if (mountRef.current) {
      mountRef.current.appendChild(renderer.domElement)
    }

    // Handle zoom with wheel - attach after canvas is in DOM
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault()
      camera.position.z += e.deltaY * 0.01
      camera.position.z = Math.max(3, Math.min(15, camera.position.z))
    }

    // Use setTimeout to ensure canvas is in DOM
    setTimeout(() => {
      if (renderer.domElement) {
        renderer.domElement.addEventListener('wheel', handleWheel, { passive: false })
      }
    }, 100)

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
    scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1)
    directionalLight.position.set(10, 10, 5)
    scene.add(directionalLight)

    const pointLight = new THREE.PointLight(0x0000ff, 0.5)
    pointLight.position.set(-10, -10, -5)
    scene.add(pointLight)

    // Create a group to hold all objects
    const group = new THREE.Group()
    scene.add(group)

    // Create orange box
    const boxGeometry = new THREE.BoxGeometry(1, 1, 1)
    const boxMaterial = new THREE.MeshStandardMaterial({ color: 0xff6600 })
    const box = new THREE.Mesh(boxGeometry, boxMaterial)
    box.position.x = -2
    group.add(box)

    // Create wireframe sphere
    const sphereGeometry = new THREE.SphereGeometry(0.7, 32, 32)
    const sphereMaterial = new THREE.MeshStandardMaterial({
      color: 0xadd8e6,
      wireframe: true
    })
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial)
    sphere.position.x = 2
    group.add(sphere)

    // Create torus
    const torusGeometry = new THREE.TorusGeometry(0.6, 0.2, 16, 100)
    const torusMaterial = new THREE.MeshStandardMaterial({ color: 0x00ff00 })
    const torus = new THREE.Mesh(torusGeometry, torusMaterial)
    torus.position.y = 2
    group.add(torus)

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate)

      // Rotate individual objects
      box.rotation.x += 0.01
      box.rotation.y += 0.01

      sphere.rotation.y += 0.005

      torus.rotation.x += 0.02
      torus.rotation.y += 0.01

      // Apply rotation to the group based on mouse drag
      group.rotation.y = rotationRef.current.y
      group.rotation.x = rotationRef.current.x

      renderer.render(scene, camera)
    }

    animate()

    // Handle window resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }

    window.addEventListener('resize', handleResize)

    // Cleanup
    return () => {
      renderer.domElement.removeEventListener('wheel', handleWheel)
      window.removeEventListener('resize', handleResize)
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [])

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true)
    mouseRef.current = { x: e.clientX, y: e.clientY }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return

    const deltaX = e.clientX - mouseRef.current.x
    const deltaY = e.clientY - mouseRef.current.y

    rotationRef.current.y += deltaX * 0.01
    rotationRef.current.x += deltaY * 0.01

    mouseRef.current = { x: e.clientX, y: e.clientY }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  return (
    <div
      style={{ width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative' }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      <div ref={mountRef} />

      <div style={{
        position: 'absolute',
        top: 20,
        left: 20,
        color: 'white',
        fontFamily: 'sans-serif',
        pointerEvents: 'none',
        textShadow: '0 2px 4px rgba(0,0,0,0.5)'
      }}>
        <h2 style={{ margin: 0 }}>React + Three.js Starter</h2>
        <p style={{ fontSize: '14px', opacity: 0.8 }}>
          • Drag to rotate the scene<br />
          • Scroll to zoom in/out<br />
          • Objects auto-rotate
        </p>
      </div>
    </div>
  )
}