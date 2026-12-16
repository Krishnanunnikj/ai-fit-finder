// FILE: SpeakButton.tsx
// The small microphone at the end of the task box.

// ============================================================================
// SECTION 1: ICONS
// ============================================================================
const MIC = 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3'
const STOP = 'M8 8h8v8H8Z'

interface SpeakProps {
  state: 'off' | 'on' | 'ending'
  onStart: () => void
  onStop: () => void
}

// ============================================================================
// SECTION 2: THE BUTTON
// Tap once to talk. Tap again to stop.
// ============================================================================
export function SpeakButton({ state, onStart, onStop }: SpeakProps) {
  const off = state === 'off'
  const label = off ? 'Speak your task' : 'Stop listening'
  return (
    <button
      type="button" className="mic" data-on={!off} aria-label={label} title={label}
      onClick={off ? onStart : onStop}
    >
      <svg
        key={String(off)} className="swap" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"
        fill={off ? 'none' : 'currentColor'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      >
        <path d={off ? MIC : STOP} />
      </svg>
    </button>
  )
}
