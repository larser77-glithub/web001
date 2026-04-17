// ==========================================================
// OptimusX - Three.js로 구현한 춤추는 휴머노이드
// - 마우스 커서를 따라 머리/눈이 추적
// - 미묘한 춤 애니메이션 (사인파 기반)
// - Day/Night 테마에 따라 색상 반응
// ==========================================================

import * as THREE from 'three'

export function mountOptimus(container) {
  const width = container.clientWidth
  const height = container.clientHeight

  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(0x000000, 8, 20)

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100)
  camera.position.set(0, 0.3, 5.5)
  camera.lookAt(0, 0, 0)

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(width, height)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.setClearColor(0x000000, 0)
  container.appendChild(renderer.domElement)

  // ========== Lights ==========
  const ambient = new THREE.AmbientLight(0xffffff, 0.55)
  scene.add(ambient)

  const keyLight = new THREE.DirectionalLight(0x7dd3fc, 1.2)
  keyLight.position.set(3, 4, 5)
  scene.add(keyLight)

  const rimLight = new THREE.DirectionalLight(0xa78bfa, 0.8)
  rimLight.position.set(-3, 2, -2)
  scene.add(rimLight)

  const accentLight = new THREE.PointLight(0xec4899, 0.8, 10)
  accentLight.position.set(0, 1, 3)
  scene.add(accentLight)

  // ========== Robot materials ==========
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xe5e7eb,
    metalness: 0.85,
    roughness: 0.25
  })
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1f2937,
    metalness: 0.9,
    roughness: 0.3
  })
  const glowMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee })
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee })

  const robot = new THREE.Group()
  scene.add(robot)

  // ---------- Head ----------
  const head = new THREE.Group()
  const headGeo = new THREE.BoxGeometry(0.85, 0.9, 0.8, 1, 1, 1)
  // 가장자리 둥글게 (chamfer 대신 단순 스케일)
  const headMesh = new THREE.Mesh(headGeo, bodyMat)
  head.add(headMesh)

  // Face plate (어두운 visor)
  const visorGeo = new THREE.BoxGeometry(0.78, 0.42, 0.02)
  const visor = new THREE.Mesh(visorGeo, darkMat)
  visor.position.set(0, 0.05, 0.41)
  head.add(visor)

  // Eyes (glowing)
  const eyeGeo = new THREE.SphereGeometry(0.07, 16, 16)
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat)
  leftEye.position.set(-0.18, 0.08, 0.43)
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat)
  rightEye.position.set(0.18, 0.08, 0.43)
  head.add(leftEye, rightEye)

  // Antenna glow
  const antennaGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.15, 8)
  const antenna = new THREE.Mesh(antennaGeo, darkMat)
  antenna.position.set(0, 0.52, 0)
  const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), glowMat)
  antennaTip.position.set(0, 0.62, 0)
  head.add(antenna, antennaTip)

  head.position.y = 1.5
  robot.add(head)

  // ---------- Neck ----------
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.15, 0.18, 12),
    darkMat
  )
  neck.position.y = 1.05
  robot.add(neck)

  // ---------- Torso ----------
  const torso = new THREE.Group()
  const chestGeo = new THREE.BoxGeometry(1.2, 1.1, 0.6)
  const chest = new THREE.Mesh(chestGeo, bodyMat)
  torso.add(chest)

  // Chest glow panel
  const chestPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.35, 0.02),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee })
  )
  chestPanel.position.z = 0.31
  chestPanel.position.y = 0.05
  torso.add(chestPanel)

  // Side panels (darker)
  const leftSide = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 0.55), darkMat)
  leftSide.position.x = -0.62
  const rightSide = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 0.55), darkMat)
  rightSide.position.x = 0.62
  torso.add(leftSide, rightSide)

  torso.position.y = 0.4
  robot.add(torso)

  // ---------- Shoulders + Arms ----------
  function makeArm(side) {
    const arm = new THREE.Group()
    // shoulder ball
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), darkMat)
    arm.add(shoulder)
    // upper arm
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.6, 12), bodyMat)
    upper.position.y = -0.4
    arm.add(upper)
    // elbow
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), darkMat)
    elbow.position.y = -0.72
    arm.add(elbow)
    // forearm
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.55, 12), bodyMat)
    forearm.position.y = -1.02
    arm.add(forearm)
    // hand
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.12), darkMat)
    hand.position.y = -1.34
    arm.add(hand)
    // fingers hint
    for (let i = -1; i <= 1; i++) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.04), darkMat)
      f.position.set(i * 0.05, -1.46, 0.03)
      arm.add(f)
    }

    arm.position.set(side * 0.75, 0.85, 0)
    return arm
  }
  const leftArm = makeArm(-1)
  const rightArm = makeArm(1)
  robot.add(leftArm, rightArm)

  // ---------- Hips + Legs ----------
  const hips = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.35, 0.55), darkMat)
  hips.position.y = -0.25
  robot.add(hips)

  function makeLeg(side) {
    const leg = new THREE.Group()
    const hip = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 14), darkMat)
    leg.add(hip)
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.7, 12), bodyMat)
    thigh.position.y = -0.45
    leg.add(thigh)
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), darkMat)
    knee.position.y = -0.82
    leg.add(knee)
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.65, 12), bodyMat)
    shin.position.y = -1.17
    leg.add(shin)
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.45), darkMat)
    foot.position.y = -1.55
    foot.position.z = 0.08
    leg.add(foot)

    leg.position.set(side * 0.28, -0.4, 0)
    return leg
  }
  const leftLeg = makeLeg(-1)
  const rightLeg = makeLeg(1)
  robot.add(leftLeg, rightLeg)

  // ---------- Orbiting circuit particles (night theme vibe) ----------
  const particlesGeo = new THREE.BufferGeometry()
  const particleCount = 80
  const positions = new Float32Array(particleCount * 3)
  const pRadius = []
  const pSpeed = []
  const pOffset = []
  for (let i = 0; i < particleCount; i++) {
    const r = 2.2 + Math.random() * 0.8
    pRadius.push(r)
    pSpeed.push(0.3 + Math.random() * 0.5)
    pOffset.push(Math.random() * Math.PI * 2)
    positions[i * 3 + 0] = r
    positions[i * 3 + 1] = (Math.random() - 0.5) * 3
    positions[i * 3 + 2] = 0
  }
  particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const particlesMat = new THREE.PointsMaterial({
    size: 0.04,
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
  const particles = new THREE.Points(particlesGeo, particlesMat)
  scene.add(particles)

  // ---------- Ground glow plate ----------
  const ringGeo = new THREE.RingGeometry(1.3, 1.5, 64)
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.4,
    side: THREE.DoubleSide
  })
  const ring = new THREE.Mesh(ringGeo, ringMat)
  ring.rotation.x = -Math.PI / 2
  ring.position.y = -1.95
  scene.add(ring)

  // Robot base offset
  robot.position.y = -0.2

  // ========== Mouse tracking ==========
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }

  function onMouseMove(e) {
    const rect = container.getBoundingClientRect()
    // Normalized to [-1, 1] around container center
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
    mouse.tx = nx
    mouse.ty = ny
  }
  window.addEventListener('mousemove', onMouseMove, { passive: true })

  // Touch support
  function onTouchMove(e) {
    if (!e.touches[0]) return
    const t = e.touches[0]
    const rect = container.getBoundingClientRect()
    mouse.tx = ((t.clientX - rect.left) / rect.width) * 2 - 1
    mouse.ty = ((t.clientY - rect.top) / rect.height) * 2 - 1
  }
  window.addEventListener('touchmove', onTouchMove, { passive: true })

  // ========== Theme reactive ==========
  function applyTheme() {
    const isNight = document.documentElement.getAttribute('data-theme') === 'night'
    if (isNight) {
      bodyMat.color.setHex(0x2a3548)
      bodyMat.emissive = new THREE.Color(0x0a1020)
      particlesMat.color.setHex(0x22d3ee)
      particlesMat.opacity = 0.85
      ringMat.opacity = 0.6
      glowMat.color.setHex(0xa78bfa)
      eyeMat.color.setHex(0xf472b6)
      chestPanel.material.color.setHex(0xa78bfa)
      accentLight.color.setHex(0xf472b6)
      keyLight.color.setHex(0x22d3ee)
      rimLight.color.setHex(0xa78bfa)
    } else {
      bodyMat.color.setHex(0xe5e7eb)
      bodyMat.emissive = new THREE.Color(0x000000)
      particlesMat.color.setHex(0x0ea5e9)
      particlesMat.opacity = 0.5
      ringMat.opacity = 0.35
      glowMat.color.setHex(0x0ea5e9)
      eyeMat.color.setHex(0x0ea5e9)
      chestPanel.material.color.setHex(0x0ea5e9)
      accentLight.color.setHex(0xec4899)
      keyLight.color.setHex(0x7dd3fc)
      rimLight.color.setHex(0x6366f1)
    }
  }
  applyTheme()
  window.addEventListener('theme-change', applyTheme)

  // ========== Animation ==========
  const clock = new THREE.Clock()
  let raf = 0

  function animate() {
    const t = clock.getElapsedTime()

    // Smooth mouse follow
    mouse.x += (mouse.tx - mouse.x) * 0.08
    mouse.y += (mouse.ty - mouse.y) * 0.08

    // Head tracks mouse
    head.rotation.y = mouse.x * 0.6
    head.rotation.x = mouse.y * 0.35
    // Eyes also track (subtle offset)
    leftEye.position.x = -0.18 + mouse.x * 0.03
    rightEye.position.x = 0.18 + mouse.x * 0.03
    leftEye.position.y = 0.08 + mouse.y * 0.02
    rightEye.position.y = 0.08 + mouse.y * 0.02

    // Eyes pulsing
    const pulse = 0.85 + Math.sin(t * 3) * 0.15
    eyeMat.color.multiplyScalar(1)
    leftEye.scale.setScalar(pulse)
    rightEye.scale.setScalar(pulse)

    // Antenna tip blink
    antennaTip.scale.setScalar(1 + Math.sin(t * 5) * 0.2)

    // Dance animation
    // Body sway side to side
    robot.position.x = Math.sin(t * 1.2) * 0.08
    robot.rotation.y = Math.sin(t * 0.8) * 0.15 + mouse.x * 0.2
    // Vertical bop
    robot.position.y = -0.2 + Math.abs(Math.sin(t * 2.4)) * 0.08

    // Shoulder rotation (arm swing)
    leftArm.rotation.x = Math.sin(t * 2.4) * 0.5 - 0.1
    rightArm.rotation.x = -Math.sin(t * 2.4) * 0.5 - 0.1
    leftArm.rotation.z = 0.12 + Math.sin(t * 2.4 + 0.5) * 0.15
    rightArm.rotation.z = -0.12 - Math.sin(t * 2.4 + 0.5) * 0.15

    // Leg slight squat
    const squat = Math.abs(Math.sin(t * 2.4)) * 0.04
    leftLeg.position.y = -0.4 - squat
    rightLeg.position.y = -0.4 - squat

    // Torso micro twist
    torso.rotation.y = Math.sin(t * 1.2) * 0.08

    // Particles orbit
    const pos = particles.geometry.attributes.position.array
    for (let i = 0; i < particleCount; i++) {
      const angle = t * pSpeed[i] + pOffset[i]
      pos[i * 3 + 0] = Math.cos(angle) * pRadius[i]
      pos[i * 3 + 2] = Math.sin(angle) * pRadius[i]
      pos[i * 3 + 1] += Math.sin(t * 2 + i) * 0.002
    }
    particles.geometry.attributes.position.needsUpdate = true

    // Ring pulse
    ring.scale.setScalar(1 + Math.sin(t * 2) * 0.05)

    renderer.render(scene, camera)
    raf = requestAnimationFrame(animate)
  }
  animate()

  // ========== Resize ==========
  function onResize() {
    const w = container.clientWidth
    const h = container.clientHeight
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
  }
  const ro = new ResizeObserver(onResize)
  ro.observe(container)

  // ========== Cleanup ==========
  return () => {
    cancelAnimationFrame(raf)
    window.removeEventListener('mousemove', onMouseMove)
    window.removeEventListener('touchmove', onTouchMove)
    window.removeEventListener('theme-change', applyTheme)
    ro.disconnect()
    renderer.dispose()
    container.removeChild(renderer.domElement)
  }
}
