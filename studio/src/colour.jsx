import { useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { hexTone, toneHex } from '../vendor/somnus.js'
import { Panel, ScrollArea } from './panels'
import { seeds } from './model'

const clamp = (n) => Math.min(1, Math.max(0, n))
const byte = (n) =>
  Math.round(n * 255)
    .toString(16)
    .padStart(2, '0')
function expand(code, alphaEnabled) {
  const value = code.trim().replace(/^#/, '').toLowerCase()
  if (!/^[a-f\d]+$/.test(value)) return
  if (value.length === 3 || (alphaEnabled && value.length === 4))
    return '#' + [...value].map((c) => c + c).join('')
  if (value.length === 6 || (alphaEnabled && value.length === 8)) return '#' + value
}
function colourOf(tone) {
  return toneHex(tone) + (tone.a < 1 ? byte(tone.a) : '')
}
function toneOf(hex, hue = 0) {
  return { ...hexTone(hex.slice(0, 7), hue), a: hex.length === 9 ? parseInt(hex.slice(7), 16) / 255 : 1 }
}
function ColourEditor({ initial, alpha, commit }) {
  const [tone, setTone] = useState(() => toneOf(initial))
  const [text, write] = useState(initial.toUpperCase())
  const pointer = useRef(null)
  const hint = useId()
  const rgb = toneHex(tone)
  const valid = expand(text, alpha)
  const hex = valid || colourOf(tone)
  const hue = 'hsl(' + tone.h + ' 100% 50%)'
  function change(part) {
    const next = { ...tone, ...part }
    setTone(next)
    write(colourOf(next).toUpperCase())
  }
  function type(value) {
    write(value)
    const next = expand(value, alpha)
    if (next) setTone(toneOf(next, tone.h))
  }
  function pick(e) {
    const rect = e.currentTarget.getBoundingClientRect()
    change({
      s: clamp((e.clientX - rect.left) / rect.width),
      v: clamp(1 - (e.clientY - rect.top) / rect.height),
    })
  }
  function keys(e) {
    const step = e.shiftKey ? 0.1 : 0.01
    if (e.key === 'ArrowRight') change({ s: clamp(tone.s + step) })
    else if (e.key === 'ArrowLeft') change({ s: clamp(tone.s - step) })
    else if (e.key === 'ArrowDown') change({ v: clamp(tone.v - step) })
    else if (e.key === 'ArrowUp') change({ v: clamp(tone.v + step) })
    else if (e.key === 'Enter' && valid) commit(hex)
    else return
    e.preventDefault()
  }
  return (
    <>
      <ScrollArea className="modalBody colourBody">
        <button
          type="button"
          className="spk-plane"
          data-focus=""
          aria-label="Saturation and brightness, arrow keys to adjust"
          aria-describedby={hint}
          style={{ '--hue': hue }}
          onPointerDown={(e) => {
            if (e.button || !e.isPrimary || pointer.current !== null) return
            pointer.current = e.pointerId
            e.currentTarget.setPointerCapture(e.pointerId)
            pick(e)
          }}
          onPointerMove={(e) => {
            if (pointer.current === e.pointerId) pick(e)
          }}
          onLostPointerCapture={(e) => {
            if (pointer.current === e.pointerId) pointer.current = null
          }}
          onKeyDown={keys}
        >
          <i style={{ left: tone.s * 100 + '%', top: (1 - tone.v) * 100 + '%', background: rgb }} />
        </button>
        <div className="colourTools">
          <div className="colourValues" id={hint}>
            <span>
              H <b>{Math.round(tone.h)}°</b>
            </span>
            <span>
              S <b>{Math.round(tone.s * 100)}%</b>
            </span>
            <span>
              V <b>{Math.round(tone.v * 100)}%</b>
            </span>
          </div>
          <input
            aria-label="Hue"
            type="range"
            min="0"
            max="359"
            step="1"
            className="spk-hue"
            style={{ '--thumb': hue }}
            value={Math.round(tone.h) % 360}
            onChange={(e) => change({ h: +e.target.value })}
          />
          {alpha && (
            <div className="opacityControl">
              <input
                type="range"
                aria-label="Opacity"
                min="0"
                max="100"
                step="1"
                style={{ '--thumb': rgb, '--colour': rgb }}
                aria-valuetext={Math.round(tone.a * 100) + '%'}
                value={Math.round(tone.a * 100)}
                onChange={(e) => change({ a: +e.target.value / 100 })}
              />
              <span>{Math.round(tone.a * 100)}%</span>
            </div>
          )}
          <div className="spk-swatches">
            {seeds.map((s) => (
              <button
                type="button"
                key={s}
                aria-label={'Use ' + s}
                className="spk-swatch"
                aria-pressed={s === rgb}
                onClick={() => change(hexTone(s, tone.h))}
              >
                <i style={{ background: s }}>{s === rgb && <Check size={16} />}</i>
              </button>
            ))}
          </div>
        </div>
      </ScrollArea>
      <div className="modalFooter colourFooter">
        <div className="colourEntry">
          <button
            type="button"
            className="oldNew"
            data-transparent={alpha || undefined}
            title="Restore original colour"
            aria-label="Restore original colour"
            onClick={() => change(toneOf(initial))}
          >
            <i style={{ background: initial }} />
            <i style={{ background: hex }} />
          </button>
          <input
            aria-label="Hex color"
            type="text"
            spellCheck={false}
            autoCorrect="off"
            autoComplete="off"
            autoCapitalize="characters"
            enterKeyHint="done"
            value={text}
            aria-invalid={!valid}
            onChange={(e) => type(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && valid && !e.nativeEvent.isComposing) {
                e.preventDefault()
                commit(hex)
              }
            }}
          />
          <button
            type="button"
            className="sn-btn sn-solid spk-main"
            disabled={!valid}
            onClick={() => commit(hex)}
          >
            Apply
          </button>
        </div>
        {!valid && (
          <p role="alert">Use {alpha ? '3, 4, 6 or 8' : '3 or 6'} hex digits, for example #5CE1C3.</p>
        )}
      </div>
    </>
  )
}

export function Color({ title, value, onChange, alpha = false, pairedValue }) {
  const [open, show] = useState(false)
  const initial = expand(value || '', true) || '#888888'
  const trigger = (
    <button type="button" className="spk-trigger sn-box" aria-label={title + ' ' + initial.toUpperCase()}>
      <i style={{ background: initial }} />
      <span>{initial.toUpperCase()}</span>
      <ChevronDown size={15} />
    </button>
  )
  const words = title.replace(/([a-z])([A-Z])/g, (_, a, b) => a + ' ' + b.toLowerCase())
  const name = words[0].toUpperCase() + words.slice(1)
  const label = title === 'Main' || title === 'Second' ? title + ' colour' : name
  return (
    <div className="row color">
      <span>{name}</span>
      <Panel title={label} open={open} onOpenChange={show} className="spk-pop" trigger={trigger}>
        <ColourEditor
          initial={initial}
          alpha={alpha || initial.length === 9}
          commit={(next) => {
            if (next !== initial || (pairedValue && next !== expand(pairedValue, true))) onChange(next)
            show(false)
          }}
        />
      </Panel>
    </div>
  )
}
