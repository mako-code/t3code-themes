import { useRef, useState } from 'react'
import { ensureThemes, needsThemes } from './catalogue'
import { checked } from './model'

// Only the newest selection may replace the active project, even when requests finish out of order.
export function useSelection(notify) {
  const waiting = useRef(null)
  const [pending, setPending] = useState(null)
  function cancel() {
    waiting.current = null
    setPending(null)
  }
  async function select(state, apply, part = false) {
    const token = { state, part }
    waiting.current = token
    try {
      if (needsThemes(state)) {
        setPending(state)
        await ensureThemes(state)
        if (waiting.current !== token) return
      }
      checked(state)
      apply()
    } catch (error) {
      if (waiting.current === token) notify(error.message)
    } finally {
      if (waiting.current === token) cancel()
    }
  }
  return { waiting, select, cancel, pending }
}
