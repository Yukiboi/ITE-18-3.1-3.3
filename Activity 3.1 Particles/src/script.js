import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
// import * as dat from 'lil-gui'

/**
 * Base setup
 */
// Debug GUI
// const gui = new dat.GUI()

// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/**
 * Textures
 */
const textureLoader = new THREE.TextureLoader()
const particleTexture = textureLoader.load('/textures/particles/12.png')

/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.set(0, -1, 0)
scene.add(camera)

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({ canvas })
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

/**
 * Controls
 */
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Handle resize
 */
window.addEventListener('resize', () =>
{
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/** 
 *   Particles
 */ 

// const count = 8000
// const positions = new Float32Array(count * 3)
// const colors = new Float32Array(count * 3)

// for (let i = 0; i < count * 3; i++) {
//     positions[i] = (Math.random() - 0.5) * 60
//     colors[i] = 1.0 // pure white for stars
// }

// const particlesGeometry = new THREE.BufferGeometry()
// particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
// particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

// const particlesMaterial = new THREE.PointsMaterial({
//     size: 0.07,
//     sizeAttenuation: true,
//     transparent: true,
//     alphaMap: particleTexture,
//     // particlesMaterial.alphaTest = 0.001
//     // particlesMaterial.depthTest = false
//     depthWrite: false,
//     blending: THREE.AdditiveBlending,
//     vertexColors: true
// })

// const particles = new THREE.Points(particlesGeometry, particlesMaterial)
// scene.add(particles)

/** 
 *   Waves
 */ 

const count = 7000
const positions = new Float32Array(count * 3)
const colors = new Float32Array(count * 3)

// --- Wave Parameters ---
const particleSpread = 80 
const waveAmplitude = 6 
const waveFrequency = 0.8
const yRandomness = 30 

for (let i = 0; i < count; i++) {
    const i3 = i * 3


    const x = (Math.random() - 0.5) * particleSpread
    const z = (Math.random() - 0.5) * particleSpread
    positions[i3] = x
    positions[i3 + 2] = z

    const waveY = Math.sin(x * waveFrequency) * waveAmplitude
    const randomY = (Math.random() - 0.5) * yRandomness
    positions[i3 + 1] = waveY + randomY

    let r, g, b;
    const colorType = Math.random()

    if (colorType < 0.3) {
        r = 0.9 + Math.random() * 0.1
        g = 0.6 + Math.random() * 0.2
        b = 0.1 + Math.random() * 0.2
    } else if (colorType < 0.7) {
        const brightness = 0.9 + Math.random() * 0.1
        r = brightness
        g = brightness
        b = brightness
    } else {
        r = 0.3 + Math.random() * 0.4
        g = 0.6 + Math.random() * 0.4
        b = 0.8 + Math.random() * 0.2
    }

    colors[i3] = r
    colors[i3 + 1] = g
    colors[i3 + 2] = b
}

const particlesGeometry = new THREE.BufferGeometry()
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))


const particlesMaterial = new THREE.PointsMaterial({
    size: 1,
    sizeAttenuation: true,
    transparent: true,
    alphaMap: particleTexture,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true
})

const particles = new THREE.Points(particlesGeometry, particlesMaterial)
scene.add(particles)

/**
 * Animation
 */
const clock = new THREE.Clock()

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()

    //Rotation of particle
    particles.rotation.y = elapsedTime * 0.05

    // trip session animation
    const positions = particlesGeometry.attributes.position.array
    for (let i = 0; i < count; i++) {
        const i3 = i * 3
        const x = positions[i3]
        const z = positions[i3 + 2]
        positions[i3 + 1] = Math.tan(elapsedTime + x * 7 + z * 0.3) * 1
    }
    particlesGeometry.attributes.position.needsUpdate = true

    // Update controls
    controls.update()

    // Render
    renderer.render(scene, camera)

    // Loop
    window.requestAnimationFrame(tick)
}

tick()
