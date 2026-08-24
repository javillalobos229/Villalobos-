import { useEffect, useState, useRef } from 'react'
import { useGameState, actions } from '../store'
import { speakInstruction, playTransition, playVictory } from '../tts'

export function DayPhase() {
  const state = useGameState()
  const [showResolution, setShowResolution] = useState(false)
  const resolution = state.lastResolution
  const daySpokenRef = useRef(false)
  const resolutionSpokenRef = useRef(false)

  useEffect(() => {
    // Speak "Todos cabeza arriba" ONCE
    if (!daySpokenRef.current) {
      daySpokenRef.current = true
      speakInstruction('Todos cabeza arriba.')
      playTransition()
    }
    const t = setTimeout(() => setShowResolution(true), 3000)
    return () => clearTimeout(t)
  }, [])

  // Speak resolution when it appears — separate instruction, spoken once
  useEffect(() => {
    if (!showResolution || !resolution || resolutionSpokenRef.current) return
    resolutionSpokenRef.current = true
    const lines: string[] = []
    if (resolution.saved) {
      lines.push('El doctor salvó al jugador.')
    } else if (resolution.eliminated) {
      lines.push('Un jugador fue eliminado.')
    } else {
      lines.push('Nadie fue eliminado esta noche.')
    }
    if (resolution.detectiveFound) {
      lines.push(`El detective encontró a un asesino, quedan ${resolution.assassinsRemaining}.`)
    } else if (resolution.detectiveSuspect) {
      lines.push('El detective no encontró al asesino.')
    }
    speakInstruction(lines.join(' '))
    if (state.winner) playVictory()
  }, [showResolution])

  if (!showResolution) {
    return (
      <div className="screen night-screen">
        <div className="phase-badge">Ronda {state.round} · Día</div>
        <div className="night-icon">☀️</div>
        <h2 className="night-title">Todos cabeza arriba</h2>
        <p className="muted">Preparando resolución…</p>
      </div>
    )
  }

  if (!resolution) return null

  const getPlayerName = (id: string | null) =>
    id ? state.players.find((p) => p.id === id)?.name ?? '?' : null

  return (
    <div className="screen">
      <div className="phase-badge">Ronda {state.round} · Día</div>
      <div style={{ textAlign: 'center', marginTop: 20, marginBottom: 20 }}>
        <div style={{ fontSize: '3rem' }}>☀️</div>
        <h2 className="section-title">Resolución de la ronda {state.round}</h2>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {/* Attack result */}
        <div className="resolution-card">
          <div className="resolution-row">
            <span className="rr-icon">🔪</span>
            <span className="rr-text">
              {resolution.eliminated ? (
                <>Asesinos eliminaron a <span className="rr-name">{getPlayerName(resolution.eliminated)}</span></>
              ) : resolution.saved ? (
                <>El doctor salvó a <span className="rr-name">{getPlayerName(resolution.assassinTarget)}</span></>
              ) : (
                <>Nadie fue eliminado esta noche.</>
              )}
            </span>
          </div>
          <div className="resolution-row">
            <span className="rr-icon">💉</span>
            <span className="rr-text">
              {resolution.doctorSave ? (
                <>Doctor protegió a <span className="rr-name">{getPlayerName(resolution.doctorSave)}</span></>
              ) : (
                <>El doctor no protegió a nadie.</>
              )}
            </span>
          </div>
          <div className="resolution-row">
            <span className="rr-icon">🔎</span>
            <span className="rr-text">
              {resolution.detectiveFound ? (
                <>El detective encontró a un asesino. <span className="rr-name">Quedan {resolution.assassinsRemaining}.</span></>
              ) : resolution.detectiveSuspect ? (
                <>El detective no encontró al asesino.</>
              ) : (
                <>El detective no investigó.</>
              )}
            </span>
          </div>
        </div>

        {/* Summary */}
        <div className="resolution-card">
          <h3 style={{ fontSize: '1rem', marginBottom: 12, color: 'var(--text-dim)' }}>📋 Resumen de la ronda</h3>
          <div className="resolution-row">
            <span className="rr-icon">🔪</span>
            <span className="rr-text">Asesinos eliminaron: <span className="rr-name">{getPlayerName(resolution.eliminated) ?? '—'}</span></span>
          </div>
          <div className="resolution-row">
            <span className="rr-icon">💉</span>
            <span className="rr-text">Doctor salvó: <span className="rr-name">{getPlayerName(resolution.doctorSave) ?? '—'}</span></span>
          </div>
          <div className="resolution-row">
            <span className="rr-icon">🔎</span>
            <span className="rr-text">Detective sospechó de: <span className="rr-name">{getPlayerName(resolution.detectiveSuspect) ?? '—'}</span></span>
          </div>
          <div className="resolution-row">
            <span className="rr-icon">{resolution.eliminated || resolution.detectiveEliminated ? '💀' : '🛡️'}</span>
            <span className="rr-text">Resultado: <span className="rr-name">
              {resolution.eliminated || resolution.detectiveEliminated
                ? `${[getPlayerName(resolution.eliminated), getPlayerName(resolution.detectiveEliminated)].filter(Boolean).join(', ')} eliminado(s)`
                : 'Nadie eliminado'}
            </span></span>
          </div>
        </div>
      </div>

      <div style={{ paddingTop: 16, paddingBottom: 20 }}>
        <button className="btn btn-primary btn-lg" onClick={() => actions.nextRound()}>
          🌙 Siguiente ronda
        </button>
      </div>
    </div>
  )
}
