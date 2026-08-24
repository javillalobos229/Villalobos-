export type Role = 'assassin' | 'detective' | 'doctor' | 'citizen'

export type Phase =
  | 'home'
  | 'players'
  | 'config'
  | 'roleReveal'
  | 'night'
  | 'day'
  | 'ended'
  | 'history'

export interface Player {
  id: string
  name: string
  role: Role
  alive: boolean
}

export interface GameConfig {
  assassins: number
  detectives: number
  doctors: number
}

export interface RoundRecord {
  round: number
  assassinTarget: string | null
  doctorSave: string | null
  detectiveSuspect: string | null
  eliminated: string | null
  saved: boolean
  detectiveFound: boolean
  detectiveEliminated: string | null
  assassinsRemaining: number
}

export interface CompletedGame {
  id: string
  date: string
  winner: 'citizens' | 'assassins'
  rounds: number
  players: { name: string; role: Role }[]
  history: RoundRecord[]
}

export interface GameState {
  phase: Phase
  players: Player[]
  config: GameConfig
  round: number
  currentNightStep: number
  nightTargets: {
    assassinTarget: string | null
    doctorSave: string | null
    detectiveSuspect: string | null
  }
  currentRevealIndex: number
  history: RoundRecord[]
  completedGames: CompletedGame[]
  winner: 'citizens' | 'assassins' | null
  lastResolution: RoundRecord | null
  narratorEnabled: boolean
}

export interface NightStep {
  id: number
  type: 'timer' | 'select'
  title: string
  narrator: string
  duration?: number
  role?: Role
  waitAfter?: number
}

export const NIGHT_STEPS: NightStep[] = [
  { id: 0, type: 'timer', title: 'Todos cabeza abajo', narrator: 'Todos cabeza abajo.', duration: 30 },
  { id: 1, type: 'timer', title: 'Asesinos cabeza arriba', narrator: 'Asesinos cabeza arriba.', duration: 10 },
  { id: 2, type: 'select', title: 'Asesinos, a quién quieren eliminar', narrator: 'Asesinos, a quién quieren eliminar.', role: 'assassin', waitAfter: 5 },
  { id: 3, type: 'timer', title: 'Asesinos cabeza abajo', narrator: 'Asesinos cabeza abajo.', duration: 5 },
  { id: 4, type: 'timer', title: 'Doctores cabeza arriba', narrator: 'Doctores cabeza arriba.', duration: 5 },
  { id: 5, type: 'select', title: 'Doctores, a quién quieren salvar', narrator: 'Doctores, a quién quieren salvar.', role: 'doctor', waitAfter: 5 },
  { id: 6, type: 'timer', title: 'Doctores cabeza abajo', narrator: 'Doctores cabeza abajo.', duration: 5 },
  { id: 7, type: 'timer', title: 'Detectives cabeza arriba', narrator: 'Detectives cabeza arriba.', duration: 5 },
  { id: 8, type: 'select', title: 'Detectives, quién creen que es el asesino', narrator: 'Detectives, quién creen que es el asesino.', role: 'detective', waitAfter: 10 },
  { id: 9, type: 'timer', title: 'Detectives cabeza abajo', narrator: 'Detectives cabeza abajo.', duration: 5 },
]

export const ROLE_INFO: Record<Role, { name: string; icon: string; color: string; description: string }> = {
  assassin: { name: 'Asesino', icon: '🔪', color: '#e74c3c', description: 'Elimina jugadores por la noche.' },
  detective: { name: 'Detective', icon: '🔎', color: '#3498db', description: 'Investiga quién es el asesino.' },
  doctor: { name: 'Doctor', icon: '💉', color: '#2ecc71', description: 'Salva a un jugador cada noche.' },
  citizen: { name: 'Ciudadano', icon: '👤', color: '#b0b0c0', description: 'Sobrevive y descubre a los asesinos.' },
}
