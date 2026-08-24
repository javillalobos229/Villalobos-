// Text-to-Speech narrator + Web Audio sound effects — all offline, no external services.

let narratorEnabled = true

export function setNarratorEnabled(enabled: boolean) {
  narratorEnabled = enabled
  if (!enabled && typeof speechSynthesis !== 'undefined') {
    speechSynthesis.cancel()
  }
}

let cachedVoices: SpeechSynthesisVoice[] = []

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof speechSynthesis === 'undefined') return []
  const voices = speechSynthesis.getVoices()
  if (voices.length) cachedVoices = voices
  return cachedVoices
}

if (typeof speechSynthesis !== 'undefined') {
  loadVoices()
  speechSynthesis.onvoiceschanged = () => loadVoices()
}

function pickSpanishVoice(): SpeechSynthesisVoice | null {
  const voices = cachedVoices.length ? cachedVoices : loadVoices()
  // Prefer Latin American Spanish voices for a natural narrator feel
  const priority = ['es-MX', 'es-CO', 'es-AR', 'es-CL', 'es-PE', 'es-US', 'es-419', 'es-ES']
  for (const code of priority) {
    const v = voices.find((v) => v.lang === code)
    if (v) return v
  }
  // Fallback: any voice whose lang starts with es
  return voices.find((v) => v.lang.startsWith('es')) || null
}

let speakTimeout: ReturnType<typeof setTimeout> | null = null

/**
 * Centralized narrator — the ONLY function that speaks instructions.
 * Cancels any previous speech (and any pending speak timeout),
 * then speaks the text exactly once. The timer must never call this.
 */
export function speakInstruction(text: string): void {
  // Cancel any pending speak timeout from a previous call
  if (speakTimeout) {
    clearTimeout(speakTimeout)
    speakTimeout = null
  }
  // Cancel any ongoing speech
  if (typeof speechSynthesis !== 'undefined') {
    speechSynthesis.cancel()
  }
  if (!narratorEnabled || typeof speechSynthesis === 'undefined') {
    return
  }
  const utter = new SpeechSynthesisUtterance(text)
  const voice = pickSpanishVoice()
  if (voice) {
    utter.voice = voice
    utter.lang = voice.lang
  } else {
    utter.lang = 'es-CO'
  }
  // Narrator tone: slightly slower, lower pitch for a mysterious feel
  utter.rate = 0.92
  utter.pitch = 0.85
  utter.volume = 1
  // Small delay to ensure cancel() has fully taken effect before speaking
  speakTimeout = setTimeout(() => {
    speechSynthesis.speak(utter)
    speakTimeout = null
  }, 80)
}

export function stopSpeaking() {
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
}

// --- Web Audio sound effects (generated, no files needed) ---

let audioCtx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
    } catch {
      return null
    }
  }
  return audioCtx
}

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.12) {
  const ctx = getCtx()
  if (!ctx) return
  if (ctx.state === 'suspended') ctx.resume()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq
  gain.gain.setValueAtTime(volume, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + duration)
}

/** Low suspense rumble for phase transitions. */
export function playSuspense() {
  playTone(70, 1.8, 'sine', 0.15)
  setTimeout(() => playTone(55, 1.2, 'sine', 0.1), 250)
}

/** Short transition blip between night steps. */
export function playTransition() {
  playTone(330, 0.12, 'sine', 0.08)
}

/** Dramatic reveal chord. */
export function playReveal() {
  playTone(220, 0.25, 'triangle', 0.1)
  setTimeout(() => playTone(330, 0.3, 'triangle', 0.1), 120)
  setTimeout(() => playTone(440, 0.4, 'triangle', 0.08), 250)
}

/** Victory fanfare. */
export function playVictory() {
  const notes = [262, 330, 392, 523]
  notes.forEach((n, i) => setTimeout(() => playTone(n, 0.3, 'triangle', 0.12), i * 150))
}
