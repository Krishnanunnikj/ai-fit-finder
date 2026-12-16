// FILE: shake.ts
// Shakes a box when the answer in it is wrong, and puts the cursor back in it.

// ============================================================================
// SECTION 1: SHAKE
// ============================================================================
export function shake(box: HTMLElement | null) {
  if (!box) return
  box.focus()
  // Why: some people ask their device for less movement. They only see the message.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  navigator.vibrate?.(60)
  box.animate({ translate: ['0', '-8px', '8px', '-6px', '6px', '0'] }, 400)
}
