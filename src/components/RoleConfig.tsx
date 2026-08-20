import { useGameState, actions } from '../store'
import type { GameConfig } from '../types'

function Stepper({
  label, sub, icon, value, min, max, color, onChange,
}: {
  label: string
  sub: string
  icon: string
  value: number
  min: number
  max: number
  color: string
  onChange: (v: number) => void
}) {
  return (
    <div className="role-row" style={{ borderColor: value > 0 ? color + '44' : undefined }}>
      <span className="role-icon">{icon}</span>
      <div className="role-label">
        <div className="rl-name" style={{ color: value > 0 ? color : undefined }}>{label}</div>
        <div className="rl-desc">{sub}</div>
      </div>
      <div className="stepper">
        <button className="stepper-btn" disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
        <span className="stepper-val" style={{ color }}>{value}</span>
        <button className="stepper-btn" disabled={value >= max} onClick={() => onChange(value + 1)}>＋</button>
      </div>
    </div>
  )
}

export function RoleConfig() {
  const state = useGameState()
  const { config, players } = state
  const total = players.length
  const citizens = total - config.assassins - config.detectives - config.doctors
  const specials = config.assassins + config.detectives + config.doctors
  const validAssassin = config.assassins >= 1
  const validTotal = specials < total
  const canStart = validAssassin && validTotal && total >= 4

  const update = (patch: Partial<GameConfig>) => {
    const next = { ...config, ...patch }
    // Clamp so specials never exceed total - 1 (need at least 1 citizen)
    const maxSpecials = total - 1
    if (next.assassins + next.detectives + next.doctors > maxSpecials) {
      // Reduce the one being increased isn't straightforward; just clamp each
      const overflow = next.assassins + next.detectives + next.doctors - maxSpecials
      if (patch.assassins !== undefined) next.assassins = Math.max(1, next.assassins - overflow)
      else if (patch.detectives !== undefined) next.detectives = Math.max(0, next.detectives - overflow)
      else if (patch.doctors !== undefined) next.doctors = Math.max(0, next.doctors - overflow)
    }
    next.assassins = Math.max(1, next.assassins)
    actions.setConfig(next)
  }

  return (
    <div className="screen">
      <div className="back-bar">
        <button className="back-btn" onClick={() => actions.setPhase('players')}>←</button>
        <div>
          <div className="section-title">Configuración de roles</div>
          <div className="muted">{total} jugadores en total</div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        <Stepper
          label="Asesinos" sub="Eliminan por la noche" icon="🔪"
          value={config.assassins} min={1} max={total - 1} color="var(--assassin)"
          onChange={(v) => update({ assassins: v })}
        />
        <Stepper
          label="Detectives" sub="Investigan a los asesinos" icon="🔎"
          value={config.detectives} min={0} max={total - 1} color="var(--detective)"
          onChange={(v) => update({ detectives: v })}
        />
        <Stepper
          label="Doctores" sub="Salvan a un jugador" icon="💉"
          value={config.doctors} min={0} max={total - 1} color="var(--doctor)"
          onChange={(v) => update({ doctors: v })}
        />

        <div className="counter-grid">
          <div className="counter-cell">
            <div className="cc-val">{total}</div>
            <div className="cc-label">Jugadores totales</div>
          </div>
          <div className="counter-cell" style={{ borderColor: 'var(--assassin)' + '44' }}>
            <div className="cc-val" style={{ color: 'var(--assassin)' }}>{config.assassins}</div>
            <div className="cc-label">🔪 Asesinos</div>
          </div>
          <div className="counter-cell" style={{ borderColor: 'var(--detective)' + '44' }}>
            <div className="cc-val" style={{ color: 'var(--detective)' }}>{config.detectives}</div>
            <div className="cc-label">🔎 Detectives</div>
          </div>
          <div className="counter-cell" style={{ borderColor: 'var(--doctor)' + '44' }}>
            <div className="cc-val" style={{ color: 'var(--doctor)' }}>{config.doctors}</div>
            <div className="cc-label">💉 Doctores</div>
          </div>
        </div>

        <div className="counter-cell" style={{ borderColor: 'var(--citizen)' + '44' }}>
          <div className="cc-val" style={{ color: 'var(--citizen)' }}>{citizens}</div>
          <div className="cc-label">👤 Ciudadanos</div>
        </div>

        {!validAssassin && <p className="error-text" style={{ marginTop: 12 }}>Debe existir mínimo 1 asesino.</p>}
        {!validTotal && <p className="error-text" style={{ marginTop: 8 }}>Los roles especiales no pueden superar la cantidad de jugadores.</p>}
      </div>

      <div style={{ paddingTop: 16 }}>
        <button
          className="btn btn-primary btn-lg"
          disabled={!canStart}
          onClick={() => actions.startGame()}
        >
          🎲 Iniciar partida
        </button>
      </div>
    </div>
  )
}
