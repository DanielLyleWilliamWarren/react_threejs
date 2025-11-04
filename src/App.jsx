import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function App() {
  const mountRef = useRef(null)

  useEffect(() => {
    // Scene setup
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x1a1a2e)

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    )
    camera.position.z = 8

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(window.innerWidth, window.innerHeight)
    mountRef.current.appendChild(renderer.domElement)

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
    scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1)
    directionalLight.position.set(10, 10, 5)
    scene.add(directionalLight)

    const pointLight = new THREE.PointLight(0x0000ff, 0.5)
    pointLight.position.set(-10, -10, -5)
    scene.add(pointLight)

    // Create orange box
    const boxGeometry = new THREE.BoxGeometry(1, 1, 1)
    const boxMaterial = new THREE.MeshStandardMaterial({ color: 0xff6600 })
    const box = new THREE.Mesh(boxGeometry, boxMaterial)
    box.position.x = -2
    scene.add(box)

    // Create wireframe sphere
    const sphereGeometry = new THREE.SphereGeometry(0.7, 32, 32)
    const sphereMaterial = new THREE.MeshStandardMaterial({
      color: 0xadd8e6,
      wireframe: true
    })
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial)
    sphere.position.x = 2
    scene.add(sphere)

    // Create torus
    const torusGeometry = new THREE.TorusGeometry(0.6, 0.2, 16, 100)
    const torusMaterial = new THREE.MeshStandardMaterial({ color: 0x00ff00 })
    const torus = new THREE.Mesh(torusGeometry, torusMaterial)
    torus.position.y = 2
    scene.add(torus)

    // Mouse interaction
    let isDragging = false
    let previousMousePosition = { x: 0, y: 0 }
    let rotation = { x: 0, y: 0 }

    const handleMouseDown = (e) => {
      isDragging = true
      previousMousePosition = { x: e.clientX, y: e.clientY }
    }

    const handleMouseMove = (e) => {
      if (isDragging) {
        const deltaX = e.clientX - previousMousePosition.x
        const deltaY = e.clientY - previousMousePosition.y

        rotation.y += deltaX * 0.005
        rotation.x += deltaY * 0.005

        previousMousePosition = { x: e.clientX, y: e.clientY }
      }
    }

    const handleMouseUp = () => {
      isDragging = false
    }

    const handleWheel = (e) => {
      camera.position.z += e.deltaY * 0.01
      camera.position.z = Math.max(3, Math.min(15, camera.position.z))
    }

    renderer.domElement.addEventListener('mousedown', handleMouseDown)
    renderer.domElement.addEventListener('mousemove', handleMouseMove)
    renderer.domElement.addEventListener('mouseup', handleMouseUp)
    renderer.domElement.addEventListener('wheel', handleWheel)

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate)

      // Rotate objects
      box.rotation.x += 0.01
      box.rotation.y += 0.01

      sphere.rotation.y += 0.005

      torus.rotation.x += 0.02
      torus.rotation.y += 0.01

      // Apply camera rotation from mouse drag
      scene.rotation.y = rotation.y
      scene.rotation.x = rotation.x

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
      window.removeEventListener('resize', handleResize)
      renderer.domElement.removeEventListener('mousedown', handleMouseDown)
      renderer.domElement.removeEventListener('mousemove', handleMouseMove)
      renderer.domElement.removeEventListener('mouseup', handleMouseUp)
      renderer.domElement.removeEventListener('wheel', handleWheel)
      mountRef.current?.removeChild(renderer.domElement)
      renderer.dispose()
    }
  }, [])

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative' }}>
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