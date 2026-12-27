import { useEffect, useRef } from 'react'
import * as T from 'three'

type Props = { kind: 'rose' | 'gift' | 'cake'; active?: boolean; onTap?: () => void }
const mat = (color: number, roughness = 0.5, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness, side: T.DoubleSide })

export default function Scene({ kind, active, onTap }: Props) {
  const host = useRef<HTMLButtonElement>(null)
  const on = useRef(!!active)
  on.current = !!active

  useEffect(() => {
    const el = host.current!
    let renderer: T.WebGLRenderer
    try { renderer = new T.WebGLRenderer({ alpha: true, antialias: true }) } catch { el.textContent = '🌹 Tap here'; return }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    el.appendChild(renderer.domElement)
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, 0.1, 50), root = new T.Group()
    cam.position.set(0, 2.6, 7); cam.lookAt(0, 0.3, 0)
    const key = new T.DirectionalLight(0xffe2c4, 2.5); key.position.set(3, 5, 4)
    scene.add(root, key, new T.HemisphereLight(0xb77c8b, 0x08070b, 1.4))
    const add = (g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0, p: T.Object3D = root) => {
      const o = new T.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o
    }
    const gold = mat(0xd6b77c, 0.3, 0.7), wine = mat(0x7a1f3d, 0.7), dark = mat(0x17131b, 0.35, 0.3), ivory = mat(0xf4e9e2, 0.8)
    const lid = new T.Group(), flames: T.Mesh[] = []

    if (kind === 'rose') {
      for (let i = 0; i < 28; i++) {
        const t = i / 28, a = i * 2.4
        const petal = add(new T.SphereGeometry(0.35 + t * 1.1, 12, 8, 0, 2, 0.9, 1.3), mat(i % 3 ? 0x8d1f41 : 0x5c1230, 0.6), 0, 0.7 + t * 0.25, 0)
        petal.rotation.set(Math.sin(a) * t * 0.5, a, Math.cos(a) * t * 0.5)
      }
      add(new T.CylinderGeometry(0.06, 0.06, 2.2), mat(0x24452f), 0, -1.2)
    } else if (kind === 'gift') {
      add(new T.BoxGeometry(2, 1.5, 2), dark)
      add(new T.BoxGeometry(0.3, 1.52, 2.02), wine); add(new T.BoxGeometry(2.02, 1.52, 0.3), wine)
      lid.position.set(0, 0.75, -1.08); root.add(lid)
      add(new T.BoxGeometry(2.16, 0.35, 2.16), dark, 0, 0.17, 1.08, lid)
      add(new T.BoxGeometry(0.3, 0.37, 2.18), wine, 0, 0.17, 1.08, lid)
      add(new T.BoxGeometry(2.18, 0.08, 2.18), gold, 0, 0, 1.08, lid)
      for (const s of [-1, 1]) add(new T.TorusGeometry(0.33, 0.1, 8, 24), wine, s * 0.3, 0.55, 1.08, lid).rotation.z = s * -0.5
    } else {
      for (const [r, y] of [[1.6, -0.4], [1.05, 0.45]]) {
        add(new T.CylinderGeometry(r, r, 0.85, 40), y < 0 ? wine : ivory, 0, y)
        add(new T.TorusGeometry(r, 0.06, 8, 48), gold, 0, y + 0.42).rotation.x = Math.PI / 2
        for (let i = 0; i < 16; i++) add(new T.SphereGeometry(0.07, 8, 8), gold, Math.cos(i * Math.PI / 8) * r, y - 0.35, Math.sin(i * Math.PI / 8) * r)
      }
      for (let i = 0; i < 5; i++) {
        const x = Math.cos(i * 1.257) * 0.6, z = Math.sin(i * 1.257) * 0.6
        add(new T.CylinderGeometry(0.05, 0.05, 0.6), gold, x, 1.15, z)
        flames.push(add(new T.ConeGeometry(0.09, 0.3, 10), new T.MeshBasicMaterial({ color: 0xffb347 }), x, 1.62, z))
      }
    }

    const n = 90, pos = new Float32Array(n * 3).map(() => (Math.random() - 0.5) * 4)
    const dustGeo = new T.BufferGeometry(); dustGeo.setAttribute('position', new T.BufferAttribute(pos, 3))
    const dust = new T.Points(dustGeo, new T.PointsMaterial({ color: 0xd6b77c, size: 0.05, transparent: true }))
    scene.add(dust)

    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0, visible = true, open = 0, px = 0
    const size = () => { const w = el.clientWidth; renderer.setSize(w, w); }
    const ro = new ResizeObserver(size); ro.observe(el)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(el)
    const move = (e: PointerEvent) => { px = e.clientX / innerWidth - 0.5 }
    addEventListener('pointermove', move)
    const loop = (ms: number) => {
      frame = requestAnimationFrame(loop)
      if (!visible) return
      const t = still ? 0 : ms / 1000
      open += ((on.current ? 1 : 0) - open) * (still ? 1 : 0.06)
      root.rotation.y = kind === 'gift' ? 0.6 + Math.sin(t * 0.6) * 0.12 + px * 0.5 : t * 0.25 + px
      root.position.y = Math.sin(t) * 0.07
      lid.rotation.x = -open * 1.9
      flames.forEach((f, i) => { f.scale.setScalar(Math.max(0.001, (1 - open) * (1 + Math.sin(t * 12 + i) * 0.12))) })
      dust.visible = kind === 'rose' || open > 0.1
      dust.rotation.y = t * 0.2
      dust.position.y = kind === 'rose' ? 0 : open + Math.sin(t) * 0.2
      renderer.render(scene, cam)
    }
    frame = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(frame); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move)
      scene.traverse(o => { if (o instanceof T.Mesh || o instanceof T.Points) { o.geometry.dispose(); (o.material as T.Material).dispose() } })
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove()
    }
  }, [kind])

  return <button ref={host} onClick={onTap} aria-label={kind} className="block w-full max-w-sm aspect-square mx-auto" />
}
