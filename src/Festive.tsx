import { useEffect, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { ArrowDown, CalendarDays, Check, Gift, Heart, Sparkle, Sparkles } from 'lucide-react'
import { m, useReducedMotion } from 'motion/react'

export const art = `${import.meta.env.BASE_URL}art/`

const ChristmasDay = new Date(2026, 11, 25).getTime()
const dayAfterChristmas = new Date(2026, 11, 26).getTime()

export function Countdown() {
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    if (Date.now() >= dayAfterChristmas) return

    const interval = window.setInterval(() => {
      const time = Date.now()
      setNow(time)
      if (time >= dayAfterChristmas) window.clearInterval(interval)
    }, 1000)
    return () => window.clearInterval(interval)
  }, [])

  const remaining = Math.ceil(Math.max(0, ChristmasDay - now) / 1000)
  const units = [
    { value: Math.floor(remaining / 86400), label: 'Days' },
    { value: Math.floor((remaining % 86400) / 3600), label: 'Hours' },
    { value: Math.floor((remaining % 3600) / 60), label: 'Min' },
    { value: remaining % 60, label: 'Sec' },
  ]

  return (
    <div className="stat countdown">
      <dt><CalendarDays size={16} /> Christmas countdown</dt>
      {now < ChristmasDay ? (
        <dd>
          <div className="countdown-units" role="timer" aria-label="Time until Christmas Day in your local time">
            {units.map(({ value, label }) => (
              <span key={label}>
                <strong>{String(value).padStart(2, '0')}</strong>
                <small>{label}</small>
              </span>
            ))}
          </div>
        </dd>
      ) : (
        <dd className="stat-value">{now < dayAfterChristmas ? 'Merry Christmas!' : 'Christmas 2026 has passed'}</dd>
      )}
    </div>
  )
}

const lights = [
  [1, 6], [5, 16], [10, 21], [15, 22], [20, 18], [25, 10],
  [30, 4], [35, 10], [40, 18], [45, 23], [50, 24], [55, 20], [60, 12], [65, 5],
  [70, 5], [75, 12], [80, 21], [85, 25], [90, 23], [95, 17], [99, 7],
]

function Garland() {
  return (
    <div className="garland" aria-hidden="true">
      <svg viewBox="0 0 1000 36" preserveAspectRatio="none" focusable="false">
        <path d="M-10 1 Q130 40 267 6 Q300 -2 335 9 Q475 43 624 8 Q665 -1 701 5 Q847 46 1010 1" />
      </svg>
      {lights.map(([left, top], index) => (
        <i key={left} style={{ left: `${left}%`, top, animationDelay: `${index * -0.29}s` }} />
      ))}
    </div>
  )
}

const flakes = Array.from({ length: 32 }, (_, index) => ({
  left: `${((index * 643 + 17) % 997) / 10}%`,
  '--flake-size': `${2 + (index % 4) * 0.8}px`,
  '--fall-time': `${10 + ((index * 11) % 19)}s`,
  '--fall-delay': `-${(index * 7) % 27}s`,
  '--drift': `${index % 2 ? 26 : -30}px`,
  '--flake-opacity': 0.22 + (index % 5) * 0.1,
}) as CSSProperties)

export function Snowfall() {
  return (
    <div className="snowfall" data-testid="snowfall" aria-hidden="true">
      {flakes.map((style, index) => <i key={index} style={style} />)}
    </div>
  )
}

export function Wordmark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 72" focusable="false">
      <path fill="currentColor" d="M1 4h37c11 0 18 8 18 19 0 10-8 18-18 18l27 29H50L18 37v21H7V31h27c6 0 10-4 10-9s-4-8-10-8H8zM58 16h41L92 26H67v13h23l-7 10H67v21L56 57V36q5-9 2-20Z" />
    </svg>
  )
}

export function Hero({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion()

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <Garland />
      <div className="site-width hero-layout">
        <m.div
          className="hero-copy"
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.52, ease: 'easeOut' }}
        >
          <p className="eyebrow hero-date"><Sparkle size={15} /> December 25, 2026</p>
          <h1 id="hero-title">My 2026 <em>Christmas List</em></h1>
          <p className="hero-description">Everything I would love for Christmas, organized from least expensive to most expensive.</p>
          <a className="button button-primary hero-action" href="#gifts">
            <Gift size={17} /> View My Christmas List <ArrowDown className="hero-arrow" size={16} />
          </a>
        </m.div>
        <div className="hero-visual">
          <div className="tree-aura" aria-hidden="true" />
          <div className="tree-frame">
            <img
              className="tree-art"
              src={`${art}christmas-tree.webp`}
              srcSet={`${art}christmas-tree-small.webp 640w, ${art}christmas-tree.webp 1120w`}
              sizes="(max-width: 700px) 95vw, 630px"
              width={1120}
              height={1120}
              alt="Christmas tree with warm gold lights and ribbon-wrapped presents in the snow"
              fetchPriority="high"
            />
            <div className="tree-glints" aria-hidden="true">
              <Sparkle style={{ left: '49%', top: '15%' }} />
              <Sparkle style={{ left: '29%', top: '50%', animationDelay: '-2s' }} />
              <Sparkle style={{ left: '61%', top: '42%', animationDelay: '-4s' }} />
              <Sparkle style={{ left: '60%', top: '66%', animationDelay: '-1s' }} />
              <Sparkle style={{ left: '32%', top: '77%', animationDelay: '-3s' }} />
            </div>
          </div>
          <Sparkle className="hero-star hero-star-left" aria-hidden="true" />
          <Sparkle className="hero-star hero-star-right" aria-hidden="true" />
          <i className="ornament ornament-gold" aria-hidden="true" />
          <i className="ornament ornament-red" aria-hidden="true" />
        </div>
      </div>
      {children}
    </section>
  )
}

const confettiColors = ['#e8c986', '#fff3da', '#b83b49', '#83bca4', '#e8a2a0']

function Confetti() {
  return (
    <div className="confetti" aria-hidden="true" data-testid="burrito-confetti">
      {Array.from({ length: 34 }, (_, index) => {
        const angle = index * 2.4
        const radius = 85 + (index % 7) * 28
        return (
          <m.span
            className="confetti-paper"
            key={index}
            style={{ background: confettiColors[index % confettiColors.length], borderRadius: index % 4 === 0 ? '50%' : 1 }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
            animate={{
              x: Math.cos(angle) * radius,
              y: [0, -85 - (index % 9) * 18, 100 + (index % 7) * 31],
              opacity: [1, 1, 0],
              rotate: 180 + index * 19,
            }}
            transition={{ duration: 1.35 + (index % 5) * 0.13, times: [0, 0.39, 1], ease: 'easeOut' }}
          />
        )
      })}
      {[-1, -0.6, -0.27, 0.25, 0.63, 1].map((direction, index) => (
        <m.span
          className="confetti-burrito"
          key={direction}
          initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
          animate={{
            opacity: [0, 1, 1, 0],
            x: direction * 200,
            y: [0, -102 - (index % 3) * 26, 22 + (index % 2) * 51],
            rotate: 100 * direction,
            scale: [0.4, 1.15, 0.7],
          }}
          transition={{ duration: 1.65, delay: index * 0.045, ease: 'easeOut' }}
        >
          🌯
        </m.span>
      ))}
    </div>
  )
}

export function BurritoSection() {
  const reducedMotion = useReducedMotion()
  const [celebrations, setCelebrations] = useState(0)
  const [showConfetti, setShowConfetti] = useState(false)

  useEffect(() => {
    if (!showConfetti) return
    const timeout = window.setTimeout(() => setShowConfetti(false), 2200)
    return () => window.clearTimeout(timeout)
  }, [celebrations, showConfetti])

  function approve() {
    setCelebrations((count) => count + 1)
    if (!reducedMotion) setShowConfetti(true)
  }

  return (
    <section className="burrito-section" id="burrito" aria-labelledby="burrito-title">
      <div className="site-width">
        <div className="burrito-card">
          <div className="burrito-art">
            <img
              src={`${art}burrito-gift.webp`}
              alt="A burrito peeking out of a red Christmas present tied with golden ribbon"
              width={980}
              height={735}
              loading="lazy"
              decoding="async"
            />
            <Sparkle className="burrito-star burrito-star-one" aria-hidden="true" />
            <Sparkle className="burrito-star burrito-star-two" aria-hidden="true" />
            <Sparkle className="burrito-star burrito-star-three" aria-hidden="true" />
          </div>
          <div className="burrito-copy">
            <Heart className="burrito-heart" size={22} aria-hidden="true" />
            <h2 id="burrito-title">Mom, can you make me a burrito please?</h2>
            <div className="burrito-action">
              <button type="button" className="button button-primary" onClick={approve}>
                <Sparkles size={16} /> Yes, obviously.
              </button>
              {showConfetti && !reducedMotion && <Confetti key={celebrations} />}
            </div>
            <div className="approval" role="status">
              {celebrations > 0 && <><Check size={17} /> Burrito request approved!</>}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
