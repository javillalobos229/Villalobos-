import { useGameState, actions } from '../store'

export function Home() {
  const state = useGameState()
  const hasPlayers = state.players.length > 0

  return (
    <div className="screen">
      <div className="screen-center">
        <div style={{ fontSize: '4rem', animation: 'float 3s ease-in-out infinite' }}>🕵️</div>
        <h1 className="title">Código Secreto</h1>
        <p className="subtitle">Confía en nadie… descubre al asesino.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 20 }}>
        <button className="btn btn-primary btn-lg" onClick={() => actions.setPhase('players')}>
          🎮 {hasPlayers ? 'Continuar partida' : 'Nueva partida'}
        </button>
        <button className="btn btn-ghost" onClick={() => actions.setPhase('history')}>
          📊 Ver historial
        </button>
      </div>
    </div>
  )
}
