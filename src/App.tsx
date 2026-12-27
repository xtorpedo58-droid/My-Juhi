import { lazy, Suspense, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { Lock, Mail, Music, Pause } from 'lucide-react'
import { content as c } from './content'
const Scene = lazy(() => import('./Scene'))

const Section = ({ title, children }: { title?: string; children: ReactNode }) => (
  <motion.section initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 1.4 }}
    className="relative min-h-svh flex flex-col justify-center gap-8 px-6 py-20 max-w-xl mx-auto text-center">
    {title && <h2>{title}</h2>}{children}
  </motion.section>
)
const Reveal = ({ text, className = '' }: { text: string; className?: string }) => (
  <motion.p initial={{ opacity: 0, filter: 'blur(8px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ duration: 1.6 }} className={`whitespace-pre-line ${className}`}>{text}</motion.p>
)
const Petals = () => (
  <div aria-hidden className="sky">
    {Array.from({ length: 22 }, (_, i) => (
      <i key={i} className={i < 9 ? 'petal' : 'star'} style={{ left: `${(i * 47) % 100}%`, top: i < 9 ? undefined : `${(i * 29) % 100}%`, animationDelay: `${-i * 1.7}s`, animationDuration: `${i < 9 ? 12 + (i % 5) * 2 : 4}s` }} />
    ))}
  </div>
)
function Envelope({ label, text, secret }: { label: string; text: string; secret?: boolean }) {
  const [open, setOpen] = useState(false)
  return open ? (
    <motion.div initial={{ opacity: 0, y: 60, scaleY: 0.2 }} animate={{ opacity: 1, y: 0, scaleY: 1 }} transition={{ duration: 1.1 }} className="paper">
      {text.split('\n\n').map((p, i) => (
        <motion.p key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 + i * 0.9, duration: 1 }} className="whitespace-pre-line mb-4">{p}</motion.p>
      ))}
    </motion.div>
  ) : (
    <button onClick={() => setOpen(true)} className="envelope">
      <span className="seal">{secret ? <Lock size={20} /> : <Mail size={20} />}</span><span>{label}</span>
    </button>
  )
}

export default function App() {
  const [entered, setEntered] = useState(false)
  const [gift, setGift] = useState(false)
  const [wish, setWish] = useState(false)
  const [playing, setPlaying] = useState(false)
  const audio = useRef<HTMLAudioElement>(null)
  const toggle = () => playing ? audio.current?.pause() : audio.current?.play().catch(() => setPlaying(false))

  return (
    <MotionConfig reducedMotion="user">
      <Petals />
      <audio ref={audio} src={`${import.meta.env.BASE_URL}music.mp3`} loop preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button onClick={toggle} aria-label={playing ? 'Pause music' : 'Play music'} className="music">{playing ? <Pause size={18} /> : <Music size={18} />}</button>
      <AnimatePresence mode="wait">
        {!entered ? (
          <motion.main key="intro" exit={{ opacity: 0, scale: 1.2, filter: 'blur(14px)' }} transition={{ duration: 1.3 }} className="glow min-h-svh flex flex-col items-center justify-center gap-8 px-6 text-center">
            <Reveal text={c.intro} className="serif text-2xl italic" />
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2, duration: 1.8 }} className="flex flex-col items-center gap-6">
              <h1>MY JUHI</h1><p className="tracking-[.4em] text-[#d6b77c]">JANUARY 06</p>
              <button className="gold" onClick={() => setEntered(true)}>ENTER YOUR WORLD</button>
            </motion.div>
          </motion.main>
        ) : (
          <motion.main key="world" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.5 }}>
            <Suspense fallback={<p className="p-20 text-center">Opening your world…</p>}>
              <Section>
                <h1>Happy Birthday, My Juhi</h1><p className="serif text-xl">{c.subtitle}</p><Scene kind="rose" />
              </Section>
              <Section title="A little gift for you">
                <Scene kind="gift" active={gift} onTap={() => setGift(true)} />
                {gift ? <Reveal text={c.gift} className="serif text-2xl italic" /> : <p>Tap the box to open it.</p>}
              </Section>
              <Section title="Our little story">
                <ol className="timeline">{c.story.map(([icon, title]) => (
                  <motion.li key={title} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 1 }}>
                    <span>{icon}</span><h3>{title}</h3>
                  </motion.li>))}
                </ol>
              </Section>
              <Section title="A Letter Written Just For You"><Envelope label="Open your letter" text={c.letter} /></Section>
              <Section title="Make a wish, My Juhi.">
                <Scene kind="cake" active={wish} onTap={() => setWish(true)} />
                {wish ? <Reveal text="May every beautiful dream of yours find its way to reality." className="serif text-2xl italic" />
                  : <button className="gold self-center" onClick={() => setWish(true)}>Blow out the candles</button>}
              </Section>
              <Section><Envelope label="A Little Secret For You" text={c.secret} secret /></Section>
              <section className="glow min-h-svh px-6 py-24 text-center flex flex-col items-center gap-24">
                {c.ending.map((line, i) => (
                  <motion.p key={line} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 1 }} transition={{ duration: 2 }}
                    className={i === 3 ? 'title' : 'serif text-2xl'}>{line}</motion.p>
                ))}
                <div className="w-full"><Scene kind="rose" /></div>
              </section>
            </Suspense>
          </motion.main>
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}
