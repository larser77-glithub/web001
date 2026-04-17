// ==========================================================
// Mind Map - Interactive nodes with Three.js
// 관심분야(강화학습, 로보틱스, 교육, 철학) 시각화
// ==========================================================

import * as THREE from 'three'
import { store } from './i18n.js'

export async function mountMindmap(container) {
  // Fetch data
  const res = await fetch('/api/interests')
  const data = await res.json()

  const width = container.clientWidth
  const height = container.clientHeight

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100)
  camera.position.set(0, 0, 9)

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(width, height)
  renderer.setClearColor(0x000000, 0)
  container.appendChild(renderer.domElement)

  // Label overlay (HTML)
  const labels = document.createElement('div')
  labels.style.position = 'absolute'
  labels.style.inset = '0'
  labels.style.pointerEvents = 'none'
  container.style.position = 'relative'
  container.appendChild(labels)

  const ambient = new THREE.AmbientLight(0xffffff, 0.8)
  scene.add(ambient)
  const point = new THREE.PointLight(0x22d3ee, 1.5, 20)
  point.position.set(0, 0, 5)
  scene.add(point)

  const nodes = []
  const edges = []

  // Root node
  const rootMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.6,
    metalness: 0.2,
    roughness: 0.4
  })
  const rootGeo = new THREE.IcosahedronGeometry(0.6, 1)
  const root = new THREE.Mesh(rootGeo, rootMat)
  scene.add(root)
  nodes.push({ mesh: root, data: { root: true, ...data.root }, basePos: new THREE.Vector3(0, 0, 0) })

  // Branches
  const branchColors = [0x6366f1, 0xec4899, 0x10b981, 0xf59e0b]
  const branchRadius = 3.2

  data.branches.forEach((b, i) => {
    const angle = (i / data.branches.length) * Math.PI * 2
    const pos = new THREE.Vector3(
      Math.cos(angle) * branchRadius,
      Math.sin(angle) * branchRadius * 0.7,
      Math.sin(i) * 0.5
    )
    const mat = new THREE.MeshStandardMaterial({
      color: branchColors[i % branchColors.length],
      emissive: branchColors[i % branchColors.length],
      emissiveIntensity: 0.4,
      metalness: 0.3,
      roughness: 0.5
    })
    const geo = new THREE.SphereGeometry(0.35, 24, 24)
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.copy(pos)
    scene.add(mesh)
    nodes.push({ mesh, data: b, basePos: pos.clone(), angle })

    // Edge: root → branch
    const edgePoints = [new THREE.Vector3(0,0,0), pos.clone()]
    const edgeGeo = new THREE.BufferGeometry().setFromPoints(edgePoints)
    const edgeMat = new THREE.LineBasicMaterial({
      color: branchColors[i % branchColors.length],
      transparent: true,
      opacity: 0.4
    })
    const edge = new THREE.Line(edgeGeo, edgeMat)
    scene.add(edge)
    edges.push(edge)

    // Children
    b.children.forEach((c, j) => {
      const childAngle = angle + (j - (b.children.length - 1) / 2) * 0.45
      const childPos = new THREE.Vector3(
        Math.cos(childAngle) * (branchRadius + 1.8),
        Math.sin(childAngle) * (branchRadius + 1.8) * 0.65,
        Math.sin(i + j) * 0.3
      )
      const cMat = new THREE.MeshStandardMaterial({
        color: branchColors[i % branchColors.length],
        emissive: branchColors[i % branchColors.length],
        emissiveIntensity: 0.25,
        metalness: 0.2,
        roughness: 0.6,
        transparent: true,
        opacity: 0.85
      })
      const cGeo = new THREE.SphereGeometry(0.18, 16, 16)
      const cMesh = new THREE.Mesh(cGeo, cMat)
      cMesh.position.copy(childPos)
      scene.add(cMesh)
      nodes.push({ mesh: cMesh, data: c, basePos: childPos.clone(), parent: pos.clone() })

      const cEdge = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([pos.clone(), childPos.clone()]),
        new THREE.LineBasicMaterial({
          color: branchColors[i % branchColors.length],
          transparent: true,
          opacity: 0.25
        })
      )
      scene.add(cEdge)
      edges.push(cEdge)
    })
  })

  // HTML labels for each node
  function renderLabels() {
    labels.innerHTML = ''
    nodes.forEach((n) => {
      const el = document.createElement('div')
      const isRoot = n.data.root
      const label = (store.lang === 'ko' ? n.data.label_ko : n.data.label_en) || ''
      el.textContent = label
      el.style.position = 'absolute'
      el.style.transform = 'translate(-50%, -50%)'
      el.style.fontFamily = isRoot ? 'Orbitron, sans-serif' : 'Noto Sans KR, sans-serif'
      el.style.fontWeight = isRoot ? '900' : '600'
      el.style.fontSize = isRoot ? '1.1rem' : '0.78rem'
      el.style.color = isRoot ? 'var(--accent)' : 'var(--text)'
      el.style.whiteSpace = 'nowrap'
      el.style.textShadow = '0 2px 6px rgba(0,0,0,0.3)'
      el.style.pointerEvents = 'none'
      n.labelEl = el
      labels.appendChild(el)
    })
  }
  renderLabels()
  window.addEventListener('lang-change', renderLabels)

  // Mouse interaction
  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2(-10, -10)

  function onMove(e) {
    const rect = container.getBoundingClientRect()
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
  }
  container.addEventListener('mousemove', onMove)

  const clock = new THREE.Clock()
  let hoverNode = null
  let raf = 0

  function project(pos3) {
    const v = pos3.clone().project(camera)
    return {
      x: (v.x + 1) / 2 * width,
      y: (-v.y + 1) / 2 * height
    }
  }

  function animate() {
    const t = clock.getElapsedTime()
    const w = container.clientWidth
    const h = container.clientHeight
    if (w !== width || h !== height) {
      // Resize
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }

    // Gentle scene rotation
    scene.rotation.y = Math.sin(t * 0.15) * 0.25 + pointer.x * 0.4
    scene.rotation.x = pointer.y * 0.15

    // Float animation per node
    nodes.forEach((n, i) => {
      const p = n.basePos
      n.mesh.position.x = p.x + Math.sin(t * 0.8 + i) * 0.08
      n.mesh.position.y = p.y + Math.cos(t * 0.7 + i * 1.3) * 0.08
      n.mesh.rotation.x = t * 0.3
      n.mesh.rotation.y = t * 0.2
    })

    // Raycast for hover
    raycaster.setFromCamera(pointer, camera)
    const hits = raycaster.intersectObjects(nodes.map(n => n.mesh))
    const newHover = hits[0]?.object || null
    nodes.forEach(n => {
      const isHover = n.mesh === newHover
      const target = isHover ? 1.35 : 1.0
      n.mesh.scale.lerp(new THREE.Vector3(target, target, target), 0.1)
    })
    hoverNode = newHover

    // Update label positions
    nodes.forEach(n => {
      if (!n.labelEl) return
      const screen = project(n.mesh.position)
      // Offset down from node
      const offsetY = (n.data.root ? 40 : 24)
      n.labelEl.style.left = screen.x + 'px'
      n.labelEl.style.top = (screen.y + offsetY) + 'px'
    })

    renderer.render(scene, camera)
    raf = requestAnimationFrame(animate)
  }
  animate()

  return () => {
    cancelAnimationFrame(raf)
    container.removeEventListener('mousemove', onMove)
    window.removeEventListener('lang-change', renderLabels)
    renderer.dispose()
    try { container.removeChild(renderer.domElement) } catch {}
    try { container.removeChild(labels) } catch {}
  }
}
