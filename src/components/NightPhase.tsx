import { useEffect, useState, useRef } from 'react'
import { useGameState, actions } from '../store'
import { NIGHT_STEPS, ROLE_INFO } from '../types'
import type { NightStep } from '../types'
import { speak, playTransition, playSuspense } from '../tts'

// --- Circular timer ring ---
function TimerRing({ remaining, total }: { remaining: number; total: number }) {
  const radius = 80
  const circ = 2 * Math.PI * radius
  const offset = circ * (1 - remaining / total)
  return (
    <div className="timer-ring-wrap">
      <svg width="180" height="180" viewBox="0 0 180 180">
        <circle className="timer-ring-bg" cx="90" cy="90" r={radius} />
        <circle
          className="timer-ring-progress"
          cx="90" cy="90" r={radius}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 90 90)"
        />
      </svg>
      <span className="timer-num">{remaining}</span>
    </div>
  )
}

// --- Timer step (auto-advancing countdown) ---
function TimerStep({ step, onDone }: { step: NightStep; onDone: () => void }) {
  const [remaining, setRemaining] = useState(step.duration!)
  const spokenRef = useRef(false)

  useEffect(() => {
    // Speak instruction ONCE — ref guard prevents StrictMode double-invoke
    if (!spokenRef.current) {
      spokenRef.current = true
      speakInstruction(step.narrator)
      playTransition()
    }
    // Timer runs independently and never calls speak
    const interval = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(interval)
          onDone()
          return 0
        }
        return r - 1
      })
    }, 1000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="screen night-screen">
      <div className="phase-badge">Ronda {useGameState().round} · Noche</div>
      <div className="night-icon">🌙</div>
      <h2 className="night-title">{step.title}</h2>
      <TimerRing remaining={remaining} total={step.duration!} />
      <p className="muted">No se puede saltar el temporizador…</p>
    </div>
  )
}

// --- Selection step (private pick from living players) ---
function SelectStep({ step, onDone }: { step: NightStep; onDone: () => void }) {
  const state = useGameState()
  const role = step.role!
  const info = ROLE_INFO[role]
  const livingPlayers = state.players.filter((p) => p.alive)
  const rolePlayers = state.players.filter((p) => p.alive && p.role === role)
  const [phase, setPhase] = useState<'norole' | 'select' | 'waiting'>(rolePlayers.length === 0 ? 'norole' : 'select')
  const [selected, setSelected] = useState<string | null>(null)
  const [remaining, setRemaining] = useState(step.waitAfter!)

  useEffect(() => {
    speak(step.narrator)
    playSuspense()
  }, [step.narrator])

  // Auto-advance when no players of that role are alive
  useEffect(() => {
    if (phase === 'norole') {
      const t = setTimeout(onDone, 3500)
      return () => clearTimeout(t)
    }
  }, [phase, onDone])

  // Countdown during waiting phase
  useEffect(() => {
    if (phase === 'waiting') {
      const interval = setInterval(() => {
        setRemaining((r) => {
          if (r <= 1) {
            clearInterval(interval)
            onDone()
            return 0
          }
          return r - 1
        })
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [phase, onDone])

  if (phase === 'norole') {
    return (
      <div className="screen night-screen">
        <div className="phase-badge">Ronda {state.round} · Noche</div>
        <div className="night-icon">{info.icon}</div>
        <h2 className="night-title">No hay {info.name.toLowerCase()}s vivos</h2>
        <p className="muted">Avanzando automáticamente…</p>
      </div>
    )
  }

  if (phase === 'waiting') {
    return (
      <div className="screen night-screen">
        <div className="phase-badge">Ronda {state.round} · Noche</div>
        <div className="night-icon">🔒</div>
        <h2 className="night-title">Selección confirmada</h2>
        <TimerRing remaining={remaining} total={step.waitAfter!} />
        <p className="muted">Manteniendo privacidad…</p>
      </div>
    )
  }

  return (
    <div className="screen">
      <div className="phase-badge">Ronda {state.round} · Noche</div>
      <div style={{ textAlign: 'center', marginBottom: 8, marginTop: 20 }}>
        <div style={{ fontSize: '2.5rem' }}>{info.icon}</div>
        <h2 className="night-title" style={{ color: info.color, marginTop: 8 }}>{step.title}</h2>
        <p className="muted" style={{ marginTop: 4 }}>Selección privada · no se mostrará después</p>
      </div>

      <div className="select-list" style={{ flex: 1, overflowY: 'auto' }}>
        {livingPlayers.map((p) => (
          <button
            key={p.id}
            className={`select-item ${selected === p.id ? 'selected' : ''}`}
            onClick={() => setSelected(p.id)}
          >
            <span>{p.name}</span>
            <span className="check">✓</span>
          </button>
        ))}
      </div>

      <div style={{ paddingTop: 16, paddingBottom: 20 }}>
        <button
          className="btn btn-primary btn-lg"
          disabled={!selected}
          onClick={() => {
            if (selected) {
              actions.setNightTarget(role, selected)
              setPhase('waiting')
            }
          }}
        >
          ✓ Confirmar
        </button>
      </div>
    </div>
  )
}

export function NightPhase() {
  const state = useGameState()
  const step = NIGHT_STEPS[state.currentNightStep]
  const onDoneRef = useRef(actions.advanceNightStep)
  onDoneRef.current = actions.advanceNightStep

  if (!step) return null

  return (
    <div key={step.id} className="fade-in" style={{ height: '100%' }}>
      {step.type === 'timer' ? (
        <TimerStep step={step} onDone={onDoneRef.current} />
      ) : (
        <SelectStep step={step} onDone={onDoneRef.current} />
      )}
    </div>
  )
}
