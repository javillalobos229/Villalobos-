import { useSyncExternalStore } from 'react'
import type { GameState, Player, GameConfig, Role, RoundRecord, Phase, CompletedGame } from './types'
import { NIGHT_STEPS } from './types'
import { setNarratorEnabled } from './tts'

const STORAGE_KEY = 'codigo-secreto-state-v1'

function defaultState(): GameState {
  return {
    phase: 'home',
    players: [],
    config: { assassins: 1, detectives: 1, doctors: 1 },
    round: 0,
    currentNightStep: 0,
    nightTargets: { assassinTarget: null, doctorSave: null, detectiveSuspect: null },
    currentRevealIndex: 0,
    history: [],
    completedGames: [],
    winner: null,
    lastResolution: null,
    narratorEnabled: true,
  }
}

function loadState(): GameState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<GameState>
      const merged = { ...defaultState(), ...parsed }
      // If we were mid-game, go back to home (can't resume a night phase)
      if (['roleReveal', 'night', 'day'].includes(merged.phase!)) {
        merged.phase = 'home'
      }
      return merged
    }
  } catch {
    // ignore
  }
  return defaultState()
}

let state = loadState()
setNarratorEnabled(state.narratorEnabled)

const listeners = new Set<() => void>()

function saveState(s: GameState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s))
  } catch {
    // ignore
  }
}

function setState(updater: (s: GameState) => GameState) {
  state = updater(state)
  saveState(state)
  setNarratorEnabled(state.narratorEnabled)
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getState(): GameState {
  return state
}

export function useGameState(): GameState {
  return useSyncExternalStore(subscribe, getState, getState)
}

// --- Helpers ---

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

function assignRoles(players: Player[], config: GameConfig): Player[] {
  const roles: Role[] = []
  for (let i = 0; i < config.assassins; i++) roles.push('assassin')
  for (let i = 0; i < config.detectives; i++) roles.push('detective')
  for (let i = 0; i < config.doctors; i++) roles.push('doctor')
  while (roles.length < players.length) roles.push('citizen')
  const shuffled = shuffle(roles)
  return players.map((p, i) => ({ ...p, role: shuffled[i], alive: true }))
}

function resolveRoundInternal(s: GameState): GameState {
  const { nightTargets, players, round } = s
  const target = nightTargets.assassinTarget
  const save = nightTargets.doctorSave
  const suspect = nightTargets.detectiveSuspect

  let eliminated: string | null = null
  let saved = false

  if (target) {
    if (save && save === target) {
      saved = true
    } else {
      eliminated = target
    }
  }

  let detectiveFound = false
  let detectiveEliminatedId: string | null = null
  if (suspect) {
    const suspectPlayer = players.find((p) => p.id === suspect)
    if (suspectPlayer && suspectPlayer.role === 'assassin' && suspectPlayer.alive) {
      detectiveFound = true
      detectiveEliminatedId = suspect
    }
  }

  const newPlayers = players.map((p) => ({
    ...p,
    alive:
      (eliminated !== null && p.id === eliminated) ||
      (detectiveEliminatedId !== null && p.id === detectiveEliminatedId)
        ? false
        : p.alive,
  }))

  const assassinsRemaining = newPlayers.filter((p) => p.role === 'assassin' && p.alive).length

  const resolution: RoundRecord = {
    round,
    assassinTarget: target,
    doctorSave: save,
    detectiveSuspect: suspect,
    eliminated,
    saved,
    detectiveFound,
    detectiveEliminated: detectiveEliminatedId,
    assassinsRemaining,
  }

  const livingAssassins = newPlayers.filter((p) => p.role === 'assassin' && p.alive).length
  const livingNonAssassins = newPlayers.filter((p) => p.role !== 'assassin' && p.alive).length

  let winner: 'citizens' | 'assassins' | null = null
  if (livingAssassins === 0) {
    winner = 'citizens'
  } else if (livingAssassins >= livingNonAssassins) {
    winner = 'assassins'
  }

  const newHistory = [...s.history, resolution]

  if (winner) {
    const completedGame: CompletedGame = {
      id: uid(),
      date: new Date().toISOString(),
      winner,
      rounds: round,
      players: newPlayers.map((p) => ({ name: p.name, role: p.role })),
      history: newHistory,
    }
    return {
      ...s,
      players: newPlayers,
      history: newHistory,
      lastResolution: resolution,
      winner,
      phase: 'ended',
      completedGames: [...s.completedGames, completedGame],
    }
  }

  return {
    ...s,
    players: newPlayers,
    history: newHistory,
    lastResolution: resolution,
    winner: null,
    phase: 'day',
  }
}

// --- Actions ---

export const actions = {
  setPhase(phase: Phase) {
    setState((s) => ({ ...s, phase }))
  },

  addPlayer(name: string) {
    const trimmed = name.trim()
    if (!trimmed) return
    setState((s) => ({
      ...s,
      players: [...s.players, { id: uid(), name: trimmed, role: 'citizen', alive: true }],
    }))
  },

  updatePlayer(id: string, name: string) {
    const trimmed = name.trim()
    if (!trimmed) return
    setState((s) => ({
      ...s,
      players: s.players.map((p) => (p.id === id ? { ...p, name: trimmed } : p)),
    }))
  },

  removePlayer(id: string) {
    setState((s) => ({
      ...s,
      players: s.players.filter((p) => p.id !== id),
    }))
  },

  setConfig(config: Partial<GameConfig>) {
    setState((s) => ({ ...s, config: { ...s.config, ...config } }))
  },

  startGame() {
    setState((s) => {
      if (s.players.length < 4) return s
      const specials = s.config.assassins + s.config.detectives + s.config.doctors
      if (specials >= s.players.length) return s
      if (s.config.assassins < 1) return s
      const players = assignRoles(s.players, s.config)
      return {
        ...s,
        players,
        phase: 'roleReveal',
        currentRevealIndex: 0,
        round: 1,
        history: [],
        winner: null,
        lastResolution: null,
        nightTargets: { assassinTarget: null, doctorSave: null, detectiveSuspect: null },
        currentNightStep: 0,
      }
    })
  },

  nextReveal() {
    setState((s) => {
      const next = s.currentRevealIndex + 1
      if (next >= s.players.length) {
        return {
          ...s,
          phase: 'night',
          currentNightStep: 0,
          nightTargets: { assassinTarget: null, doctorSave: null, detectiveSuspect: null },
        }
      }
      return { ...s, currentRevealIndex: next }
    })
  },

  setNightTarget(role: 'assassin' | 'doctor' | 'detective', playerId: string) {
    setState((s) => {
      const key =
        role === 'assassin' ? 'assassinTarget' : role === 'doctor' ? 'doctorSave' : 'detectiveSuspect'
      return { ...s, nightTargets: { ...s.nightTargets, [key]: playerId } }
    })
  },

  advanceNightStep() {
    setState((s) => {
      const next = s.currentNightStep + 1
      if (next >= NIGHT_STEPS.length) {
        return resolveRoundInternal(s)
      }
      return { ...s, currentNightStep: next }
    })
  },

  nextRound() {
    setState((s) => ({
      ...s,
      phase: 'night',
      round: s.round + 1,
      currentNightStep: 0,
      nightTargets: { assassinTarget: null, doctorSave: null, detectiveSuspect: null },
      lastResolution: null,
    }))
  },

  toggleNarrator() {
    setState((s) => ({ ...s, narratorEnabled: !s.narratorEnabled }))
  },

  resetGame() {
    setState((s) => ({
      ...s,
      phase: 'home',
      players: s.players.map((p) => ({ ...p, role: 'citizen' as Role, alive: true })),
      round: 0,
      currentNightStep: 0,
      nightTargets: { assassinTarget: null, doctorSave: null, detectiveSuspect: null },
      currentRevealIndex: 0,
      history: [],
      winner: null,
      lastResolution: null,
    }))
  },

  clearHistory() {
    setState((s) => ({ ...s, completedGames: [] }))
  },
}
