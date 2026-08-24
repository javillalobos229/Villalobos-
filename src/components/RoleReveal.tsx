import { useState } from 'react'
import { useGameState, actions } from '../store'
import { ROLE_INFO } from '../types'
import { playReveal } from '../tts'

export function RoleReveal() {
  const state = useGameState()
  const [revealed, setRevealed] = useState(false)
  const player = state.players[state.currentRevealIndex]
  const isLast = state.currentRevealIndex === state.players.length - 1

  if (!player) return null

  const info = ROLE_INFO[player.role]

  const handleHide = () => {
    setRevealed(false)
    actions.nextReveal()
  }

  if (!revealed) {
    return (
      <div className="screen">
        <div className="phase-badge">Revelación de roles · {state.currentRevealIndex + 1} / {state.players.length}</div>
        <div className="screen-center">
          <div style={{ fontSize: '3rem', animation: 'float 3s ease-in-out infinite' }}>📱</div>
          <p className="muted">Pasa el celular a:</p>
          <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>{player.name}</h2>
        </div>
        <div style={{ paddingBottom: 20 }}>
          <button className="btn btn-primary btn-lg" onClick={() => { setRevealed(true); playReveal() }}>
            👁️ Ver mi rol
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="screen">
      <div className="phase-badge">Revelación de roles · {state.currentRevealIndex + 1} / {state.players.length}</div>
      <div className="screen-center">
        <div className="reveal-card" style={{ borderColor: info.color }}>
          <div className="reveal-icon">{info.icon}</div>
          <div className="reveal-role" style={{ color: info.color }}>Eres {info.name}</div>
          <div className="reveal-desc">{info.description}</div>
        </div>
        <p className="muted">Recuerda: no le digas a nadie tu rol.</p>
      </div>
      <div style={{ paddingBottom: 20 }}>
        <button className="btn btn-ghost btn-lg" onClick={handleHide}>
          🙈 {isLast ? 'Ocultar mi rol e iniciar partida' : 'Ocultar mi rol'}
        </button>
      </div>
    </div>
  )
}
