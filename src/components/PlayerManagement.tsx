import { useState } from 'react'
import { useGameState, actions } from '../store'

export function PlayerManagement() {
  const state = useGameState()
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  const canStart = state.players.length >= 4

  const handleAdd = () => {
    if (name.trim()) {
      actions.addPlayer(name)
      setName('')
    }
  }

  const startEdit = (id: string, current: string) => {
    setEditingId(id)
    setEditName(current)
  }

  const saveEdit = () => {
    if (editingId && editName.trim()) {
      actions.updatePlayer(editingId, editName)
    }
    setEditingId(null)
    setEditName('')
  }

  return (
    <div className="screen">
      <div className="back-bar">
        <button className="back-btn" onClick={() => actions.setPhase('home')}>←</button>
        <div>
          <div className="section-title">Gestión de jugadores</div>
          <div className="muted">Mínimo 4 para iniciar · {state.players.length} agregados</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input
          className="input"
          placeholder="Nombre del jugador"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          maxLength={20}
        />
        <button className="btn btn-primary" style={{ width: 'auto', padding: '14px 20px' }} onClick={handleAdd} disabled={!name.trim()}>
          ＋
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {state.players.length === 0 && (
          <div className="empty-state">
            <div className="es-icon">👥</div>
            <p>No hay jugadores aún.<br />Agrega al menos 4 para empezar.</p>
          </div>
        )}
        {state.players.map((p, i) => (
          <div key={p.id} className="player-item">
            <span className="num">{i + 1}</span>
            {editingId === p.id ? (
              <>
                <input
                  className="input"
                  style={{ flex: 1, padding: '8px 12px' }}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                  autoFocus
                  maxLength={20}
                />
                <button className="icon-btn" onClick={saveEdit} style={{ color: 'var(--success)' }}>✓</button>
                <button className="icon-btn" onClick={() => { setEditingId(null); setEditName('') }}>✕</button>
              </>
            ) : (
              <>
                <span className="name">{p.name}</span>
                <button className="icon-btn" onClick={() => startEdit(p.id, p.name)}>✏️</button>
                <button className="icon-btn danger" onClick={() => actions.removePlayer(p.id)}>🗑️</button>
              </>
            )}
          </div>
        ))}
      </div>

      <div style={{ paddingTop: 16 }}>
        {!canStart && state.players.length > 0 && (
          <p className="muted" style={{ textAlign: 'center', marginBottom: 8 }}>
            Faltan {4 - state.players.length} jugador(es) para iniciar
          </p>
        )}
        <button
          className="btn btn-primary btn-lg"
          disabled={!canStart}
          onClick={() => actions.setPhase('config')}
        >
          ⚙️ Configurar roles →
        </button>
      </div>
    </div>
  )
}
