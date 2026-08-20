import { useEffect } from 'react'
import { useGameState, actions } from '../store'
import { ROLE_INFO } from '../types'
import { playVictory } from '../tts'

export function GameSummary() {
  const state = useGameState()

  useEffect(() => {
    playVictory()
  }, [])

  const winner = state.winner
  if (!winner) return null

  return (
    <div className="screen">
      <div className="phase-badge">Partida finalizada</div>
      <div style={{ marginTop: 20 }}>
        <div className={`winner-banner ${winner}`}>
          <div className="wb-icon">{winner === 'citizens' ? '🏆' : '🔪'}</div>
          <div className="wb-title" style={{ color: winner === 'citizens' ? 'var(--success)' : 'var(--assassin)' }}>
            {winner === 'citizens' ? '¡Ganan los Ciudadanos!' : '¡Ganan los Asesinos!'}
          </div>
          <p className="muted" style={{ marginTop: 8 }}>
            {winner === 'citizens'
              ? 'Todos los asesinos fueron eliminados.'
              : 'Los asesinos igualaron o superaron a los ciudadanos.'}
          </p>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        <div className="card" style={{ marginBottom: 12, textAlign: 'center' }}>
          <span className="muted">Número de rondas: </span>
          <strong style={{ fontSize: '1.4rem' }}>{state.round}</strong>
        </div>

        <h3 className="section-title" style={{ marginBottom: 12 }}>🎭 Roles revelados</h3>
        <div style={{ marginBottom: 20 }}>
          {state.players.map((p) => {
            const info = ROLE_INFO[p.role]
            return (
              <div key={p.id} className="player-item" style={{ marginBottom: 8 }}>
                <span className="num" style={{ background: info.color + '22' }}>{info.icon}</span>
                <span className="name">{p.name}</span>
                <span
                  className="role-badge"
                  style={{ background: info.color + '22', color: info.color }}
                >
                  {info.icon} {info.name}
                </span>
                <span className={`alive-dot ${p.alive ? 'alive' : 'dead'}`} />
              </div>
            )
          })}
        </div>

        <h3 className="section-title" style={{ marginBottom: 12 }}>📊 Historial completo</h3>
        {state.history.map((r) => {
          const getName = (id: string | null) =>
            id ? state.players.find((p) => p.id === id)?.name ?? '?' : '—'
          return (
            <div key={r.round} className="resolution-card">
              <h3 style={{ fontSize: '0.9rem', color: 'var(--accent)', marginBottom: 8 }}>Ronda {r.round}</h3>
              <div className="resolution-row">
                <span className="rr-icon">🔪</span>
                <span className="rr-text">Asesinos eliminaron: <span className="rr-name">{getName(r.eliminated)}</span></span>
              </div>
              <div className="resolution-row">
                <span className="rr-icon">💉</span>
                <span className="rr-text">Doctor salvó: <span className="rr-name">{getName(r.doctorSave)}</span></span>
              </div>
              <div className="resolution-row">
                <span className="rr-icon">🔎</span>
                <span className="rr-text">
                  Detective: <span className="rr-name">{r.detectiveFound ? `Encontró asesino (quedan ${r.assassinsRemaining})` : 'No encontró al asesino'}</span>
                </span>
              </div>
              <div className="resolution-row">
                <span className="rr-icon">{r.eliminated || r.detectiveEliminated ? '💀' : '🛡️'}</span>
                <span className="rr-text">Resultado: <span className="rr-name">
                  {r.eliminated || r.detectiveEliminated
                    ? `${[getName(r.eliminated), getName(r.detectiveEliminated)].filter((n) => n !== '—').join(', ')} eliminado(s)`
                    : 'Nadie eliminado'}
                </span></span>
              </div>
            </div>
          )
        })}
      </div>

      <div style={{ paddingTop: 16, paddingBottom: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button className="btn btn-primary btn-lg" onClick={() => actions.resetGame()}>
          🏠 Nueva partida
        </button>
        <button className="btn btn-ghost" onClick={() => actions.setPhase('history')}>
          📊 Ver historial
        </button>
      </div>
    </div>
  )
}
