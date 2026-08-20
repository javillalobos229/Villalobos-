import { useGameState, actions } from '../store'
import { ROLE_INFO } from '../types'

export function History() {
  const state = useGameState()
  const games = state.completedGames

  return (
    <div className="screen">
      <div className="back-bar">
        <button className="back-btn" onClick={() => actions.setPhase('home')}>←</button>
        <div>
          <div className="section-title">Historial de partidas</div>
          <div className="muted">{games.length} partida(s) guardada(s)</div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {games.length === 0 && (
          <div className="empty-state">
            <div className="es-icon">📭</div>
            <p>No hay partidas guardadas todavía.<br />Juega una partida para ver el historial.</p>
          </div>
        )}

        {games.map((game) => (
          <div key={game.id} className="history-game">
            <div className="hg-header">
              <span
                className="role-badge"
                style={{
                  background: game.winner === 'citizens' ? 'rgba(46,204,113,0.2)' : 'rgba(231,76,60,0.2)',
                  color: game.winner === 'citizens' ? 'var(--success)' : 'var(--assassin)',
                }}
              >
                {game.winner === 'citizens' ? '🏆 Ciudadanos' : '🔪 Asesinos'}
              </span>
              <span className="tag">{game.rounds} rondas</span>
            </div>
            <div className="muted" style={{ fontSize: '0.75rem', marginBottom: 8 }}>
              {new Date(game.date).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' })}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {game.players.map((p, i) => {
                const info = ROLE_INFO[p.role]
                return (
                  <span key={i} className="role-badge" style={{ background: info.color + '22', color: info.color }}>
                    {info.icon} {p.name}
                  </span>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {games.length > 0 && (
        <div style={{ paddingTop: 16, paddingBottom: 20 }}>
          <button className="btn btn-danger" onClick={() => actions.clearHistory()}>
            🗑️ Borrar historial
          </button>
        </div>
      )}
    </div>
  )
}
