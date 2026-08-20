import { useGameState, actions } from './store'
import { Home } from './components/Home'
import { PlayerManagement } from './components/PlayerManagement'
import { RoleConfig } from './components/RoleConfig'
import { RoleReveal } from './components/RoleReveal'
import { NightPhase } from './components/NightPhase'
import { DayPhase } from './components/DayPhase'
import { GameSummary } from './components/GameSummary'
import { History } from './components/History'

export default function App() {
  const state = useGameState()

  return (
    <>
      <button
        className={`narrator-toggle ${state.narratorEnabled ? '' : 'off'}`}
        onClick={() => actions.toggleNarrator()}
        title={state.narratorEnabled ? 'Narrador activado' : 'Narrador desactivado'}
      >
        {state.narratorEnabled ? '🔊' : '🔇'}
      </button>

      {state.phase === 'home' && <Home />}
      {state.phase === 'players' && <PlayerManagement />}
      {state.phase === 'config' && <RoleConfig />}
      {state.phase === 'roleReveal' && <RoleReveal />}
      {state.phase === 'night' && <NightPhase />}
      {state.phase === 'day' && <DayPhase />}
      {state.phase === 'ended' && <GameSummary />}
      {state.phase === 'history' && <History />}
    </>
  )
}
