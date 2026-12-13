import { useRef, useLayoutEffect, useMemo } from 'react'
import { FloatingDock, ComparisonSlider } from '../vendor/somnus.js'
import {
  ChevronLeft,
  ChevronRight,
  Undo2,
  Redo2,
  Settings2,
  Download,
  Save,
  RotateCcw,
  Image,
  SlidersHorizontal,
  Blend,
  Layers,
  Sparkles,
  Circle,
  Palette,
  Sun,
  Moon,
  Expand,
  Shrink,
  Heart,
  ArrowLeft,
} from 'lucide-react'
import {
  useStudio,
  Button,
  Menu,
  Filter,
  Tabs,
  PreviewFrame,
  LayerPanel,
  Quick,
  Advanced,
  AdvancedSection,
  moveFocus,
  Effects,
  Mix,
} from './app'
import { picture, name } from './model'
import { FRAMES } from './fixtures'
const dock = [
  { icon: Palette, label: 'Colour' },
  { icon: Image, label: 'Art' },
  { icon: Blend, label: 'Style' },
  { icon: Sparkles, label: 'Effects' },
  { icon: Layers, label: 'Layers' },
  { icon: SlidersHorizontal, label: 'More' },
]
const headings = ['Palette', 'Backdrops', 'Style', 'Effects', 'Layers', 'Advanced']
function Artwork() {
  const { s, scene, scenes, setScene, find, setFind, loading } = useStudio()
  const gallery = useRef(null)
  const previous = useRef(scene.id)
  function browse(event) {
    if (event.defaultPrevented || event.nativeEvent.isComposing) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    const next = moveFocus(event)
    if (next) setScene(next.dataset.scene)
  }
  useLayoutEffect(() => {
    if (previous.current === scene.id && find) {
      gallery.current.scrollTop = 0
      return
    }
    previous.current = scene.id
    const hit = gallery.current?.querySelector('[aria-pressed=true]')
    if (hit) {
      const b = hit.getBoundingClientRect(),
        box = gallery.current.getBoundingClientRect()
      if (b.bottom > box.bottom - 6 || b.top < box.top + 6) {
        const delta = b.top < box.top + 6 ? b.top - box.top - 10 : b.bottom - box.bottom + 10
        gallery.current.scrollTop += delta
      }
    }
  }, [scene.id, find])
  return (
    <>
      <Filter
        title="Find a backdrop"
        value={find}
        set={setFind}
        enter={() => scenes.length && setScene(scenes[0].id)}
      />
      <div className="artWall" ref={gallery} aria-busy={loading} onKeyDown={browse}>
        {scenes.map((t) => (
          <button
            key={t.id}
            data-scene={t.id}
            aria-pressed={t.id === scene.id}
            onClick={() => setScene(t.id)}
          >
            <div>
              {t.id === 't3-plain' ? (
                <Circle size={20} />
              ) : (
                <img src={picture(t.id, s.mode)} alt="" loading="lazy" />
              )}
            </div>
            <span>{t.id === 't3-plain' ? 'None' : t.name}</span>
          </button>
        ))}
        {!scenes.length && <p>No backdrops match this search.</p>}
      </div>
    </>
  )
}
function Workbench() {
  const { index, scenes, scene, mixTab, setMixTab, reset, step, tab } = useStudio()
  const cannotStep = scenes.length === 0 || (scenes.length === 1 && scenes[0].id === scene.id)
  const positions = useRef(new Map())
  const panel = useRef(null)
  const key = index === 3 ? index + mixTab : index === 5 ? index + tab : index
  useLayoutEffect(() => {
    const list = panel.current.querySelector('.scroller,.artWall,.tiles')
    if (!list) return
    if (index !== 1 || positions.current.has(key)) list.scrollTop = positions.current.get(key) || 0
    const surface = panel.current
    const remember = () => {
      if (!list.clientHeight) return
      const top = list.scrollTop
      positions.current.set(key, top)
      list.classList.toggle('above', top > 5)
      list.classList.toggle('below', list.scrollHeight - list.clientHeight - top > 5)
      const height = list.clientHeight
      const range = list.scrollHeight - height
      const thumb = Math.max(22, Math.round((height * height) / list.scrollHeight))
      const offset = range > 0 ? Math.max(0, Math.min(1, top / range)) * (height - thumb) : 0
      surface.style.setProperty('--thumb-y', Math.round(list.offsetTop + offset) + 'px')
      surface.style.setProperty('--thumb-h', range > 5 ? thumb + 'px' : '0px')
    }
    remember()
    const size = new ResizeObserver(remember)
    size.observe(list)
    const contents = new MutationObserver(remember)
    contents.observe(list, { childList: true, subtree: list.classList.contains('scroller') })
    list.addEventListener('toggle', remember, true)
    list.addEventListener('scroll', remember, { passive: true })
    return () => {
      list.removeEventListener('scroll', remember)
      list.removeEventListener('toggle', remember, true)
      size.disconnect()
      contents.disconnect()
    }
  }, [key])
  return (
    <div className={'surface tool' + index} key={index} ref={panel}>
      <div className="panelTitle row">
        <h2>{headings[index]}</h2>
        {index === 1 && <small>{scenes.length}</small>}
        <div className="grow" />
        {index === 1 ? (
          <>
            <Button
              icon={ChevronLeft}
              label="Previous backdrop"
              disabled={cannotStep}
              onClick={() => step(-1)}
            />
            <Button icon={ChevronRight} label="Next backdrop" disabled={cannotStep} onClick={() => step(1)} />
          </>
        ) : index === 3 ? (
          <Tabs title="Effects" items={['Browse', 'Your mix']} value={mixTab} set={setMixTab} />
        ) : (
          <Button icon={RotateCcw} label="Reset theme" onClick={reset} />
        )}
      </div>
      {index === 5 && <AdvancedSection />}
      {index === 1 ? (
        <Artwork />
      ) : index === 3 ? (
        mixTab === 'Your mix' ? (
          <Mix />
        ) : (
          <Effects />
        )
      ) : (
        <div className="fields scroller">
          {index === 0 ? (
            <>
              <Quick section="Colours" />
              <h3>Current palette</h3>
              <Spectrum />
            </>
          ) : index === 2 ? (
            <>
              <Quick section="Appearance" />
              <Quick section="Type" />
            </>
          ) : index === 4 ? (
            <LayerPanel />
          ) : (
            <Advanced />
          )}
        </div>
      )}
    </div>
  )
}
function Spectrum() {
  const { model, copy } = useStudio()
  return (
    <div className="spectrum">
      {['canvas', 'surfaceRaised', 'accent', 'text'].map((k) => (
        <button
          key={k}
          style={{ background: model.c[k] }}
          aria-label={'Copy ' + k}
          title={model.c[k]}
          onClick={() => copy(model.c[k])}
        />
      ))}
    </div>
  )
}
function Canvas() {
  const {
    model,
    s,
    phone,
    view,
    mode,
    focus,
    setFocus,
    scene,
    activeEffect,
    index,
    step,
    catalogStep,
    dirty,
    compare,
    setCompare,
    stars,
    star,
    open,
    shownThemes: themes,
  } = useStudio()
  const touch = useRef()
  const focusedEffect = index === 3 && activeEffect?.trigger === 'focus'
  const live = useMemo(
    () =>
      focusedEffect
        ? {
            ...model.theme,
            css: model.theme.css.replaceAll(':root:has([data-slot="composer-host"]:focus-within) ', ':root '),
          }
        : model.theme,
    [focusedEffect, model.theme],
  )
  const edited = (
    <PreviewFrame
      transitionKey={s.id + '/' + scene.id}
      theme={live}
      view={s.frame}
      mode={s.mode}
      phone={phone}
    />
  )
  const pos = themes.findIndex((t) => t.id === s.id)
  const cannotBrowse = themes.length === 0 || (themes.length === 1 && pos === 0)
  return (
    <main className="canvas">
      <div className="row viewbar">
        <Menu
          label="Preview scene"
          options={Object.entries(FRAMES).map(([v, f]) => [v, f.label])}
          value={s.frame}
          onChange={view}
        />
        <Button icon={s.mode === 'dark' ? Sun : Moon} label="Switch appearance" onClick={mode} />
        <div className="grow" />
        {phone &&
          (dirty ? (
            <>
              <Button
                icon={Heart}
                label="Favourite starting theme"
                aria-pressed={stars.includes(s.originalId || s.id)}
                onClick={() => star(s.originalId || s.id)}
                disabled={!!s.imported}
              />
              <Button icon={Save} label="Save a copy" onClick={() => open('save')} />
            </>
          ) : (
            <>
              <Button
                icon={ChevronLeft}
                label="Previous theme"
                disabled={cannotBrowse}
                onClick={() => catalogStep(-1)}
              />
              <Button
                icon={ChevronRight}
                label="Next theme"
                disabled={cannotBrowse}
                onClick={() => catalogStep(1)}
              />
            </>
          ))}
        <Button
          className="compare"
          icon={Blend}
          label="Compare"
          aria-pressed={compare}
          onClick={() => setCompare(!compare)}
        >
          {phone ? null : 'Compare'}
        </Button>
        <Button
          label={focus ? 'Close full preview' : 'Full preview'}
          icon={focus ? Shrink : Expand}
          onClick={() => setFocus(!focus)}
        />
      </div>
      <div
        className="stage"
        onTouchStart={(e) => (touch.current = e.touches.length === 1 ? e.touches[0] : null)}
        onTouchCancel={() => {
          touch.current = null
        }}
        onTouchEnd={(e) => {
          if (!touch.current || compare) return
          const x = e.changedTouches[0].clientX - touch.current.clientX
          if (
            Math.abs(x) > 58 &&
            Math.abs(x) > Math.abs(e.changedTouches[0].clientY - touch.current.clientY) * 1.5
          ) {
            if (index === 1) step(x < 0 ? 1 : -1)
            else if (!dirty) catalogStep(x < 0 ? 1 : -1)
          }
        }}
      >
        <div
          className="screen"
          key={compare ? 'comparison' : 'preview'}
          onInputCapture={(event) => {
            const slider = event.target
            const original = slider.valueAsNumber
            const split = (slider.clientWidth * original) / 100
            event.currentTarget.classList.toggle('onlyEdited', split < 90)
            event.currentTarget.classList.toggle('onlyOriginal', slider.clientWidth - split < 80)
            slider.setAttribute('aria-valuetext', original + '% original, ' + (100 - original) + '% edited')
          }}
        >
          {compare ? (
            <>
              <ComparisonSlider
                before={edited}
                after={
                  <PreviewFrame
                    transitionKey={s.id}
                    theme={model.original}
                    view={s.frame}
                    mode={s.mode}
                    phone={phone}
                  />
                }
              />
              <b className="orig">Original</b>
              <b className="mine">Edited</b>
            </>
          ) : (
            edited
          )}
        </div>
      </div>
      {!focus && (
        <div className="row foot">
          {!dirty ? (
            <>
              <Button
                label="Previous theme"
                icon={ChevronLeft}
                disabled={cannotBrowse}
                onClick={() => catalogStep(-1)}
              />
              <span>{pos < 0 ? name(s.id) : pos + 1 + ' / ' + themes.length}</span>
              <Button
                label="Next theme"
                icon={ChevronRight}
                disabled={cannotBrowse}
                onClick={() => catalogStep(1)}
              />
            </>
          ) : (
            <>
              <span>{name(s.id)}</span>
              <i>/</i>
              <span>{scene.id === 't3-plain' ? 'No backdrop' : scene.name}</span>
            </>
          )}
          <div className="grow" />
          <span>
            {model.contrastScore}∶1{!phone && ' text contrast'}
          </span>
          <Spectrum />
        </div>
      )}
    </main>
  )
}
export function Editor() {
  const {
    s,
    option,
    undo,
    redo,
    canUndo,
    canRedo,
    loading,
    backToGallery,
    stars,
    star,
    phone,
    savedStatus,
    focus,
    open,
    index,
    setIndex,
    dirty,
  } = useStudio()
  const ref = useRef(null)
  const lastTitle = useRef('')
  return (
    <div className={'editor ' + (focus ? 'focus' : '')}>
      <header className="editHead row">
        <h1 className="sr-only">{s.options.name || name(s.id)} theme editor</h1>
        <Button icon={ArrowLeft} label="Back to gallery" onClick={backToGallery} />
        <label className="projectTitle" data-title={s.options.name || name(s.id)}>
          <input
            aria-label="Theme name"
            aria-describedby="saveStatus"
            maxLength={48}
            placeholder={name(s.id)}
            value={s.options.name ?? name(s.id)}
            onFocus={(e) => {
              lastTitle.current = e.target.value.trim()
              e.target.select()
            }}
            onBlur={(e) => {
              const next = e.target.value.trim() || lastTitle.current || name(s.originalId || s.id)
              if (next !== e.target.value) option('name', next)
            }}
            enterKeyHint="done"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.currentTarget.blur()
            }}
            onChange={(e) => option('name', e.target.value)}
          />
          <small id="saveStatus">{dirty ? savedStatus : 'Library theme'}</small>
        </label>
        <Button
          className="heart"
          icon={Heart}
          aria-pressed={stars.includes(s.originalId || s.id)}
          label="Favourite theme"
          disabled={!!s.imported}
          onClick={() => star(s.originalId || s.id)}
        />
        <div className="grow" />
        <Button label="Undo" icon={Undo2} disabled={!canUndo} onClick={undo} />
        <Button label="Redo" icon={Redo2} disabled={!canRedo} onClick={redo} />
        <Button label="Studio settings" icon={Settings2} onClick={() => open('settings')} />
        {!phone && (
          <Button icon={Save} disabled={loading} onClick={() => open('save')}>
            Save a copy
          </Button>
        )}
        <Button icon={Download} solid disabled={loading} onClick={() => open('export')}>
          Export
        </Button>
      </header>
      <div
        className="desk"
        ref={ref}
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.classList.remove('settling')
        }}
      >
        <Canvas />
        <aside className="tray">
          {phone && <ResizeTools desk={ref} />}
          <Workbench />
        </aside>
        <nav className="rack" aria-label="Editing tools" onKeyDown={moveFocus} style={{ '--tool': index }}>
          <FloatingDock items={dock} initial={index} onChange={setIndex} />
        </nav>
      </div>
    </div>
  )
}

function ResizeTools({ desk }) {
  const grip = useRef(null)
  const drag = useRef(null)
  const moved = useRef(false)
  const frame = useRef(0)
  useLayoutEffect(() => () => cancelAnimationFrame(frame.current), [])
  function begin(e) {
    if (!e.isPrimary || e.button !== 0) return
    const node = desk.current
    const height = node.clientHeight
    const start = grip.current.closest('.tray').getBoundingClientRect().height
    moved.current = false
    drag.current = { id: e.pointerId, y: e.clientY, height, start }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function resize(e) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const delta = d.y - e.clientY
    if (Math.abs(delta) < 4 && !moved.current) return
    if (!moved.current) desk.current.classList.remove('settling')
    moved.current = true
    d.next = Math.max(28, Math.min(64, (100 * (d.start + delta)) / d.height))
    if (!frame.current)
      frame.current = requestAnimationFrame(() => {
        frame.current = 0
        desk.current.style.setProperty('--sheet', d.next + '%')
      })
  }
  function toggle(e) {
    if (moved.current && e.detail) return
    const node = desk.current
    const high = parseFloat(node.style.getPropertyValue('--sheet')) > 55
    node.classList.add('settling')
    node.style.setProperty('--sheet', high ? '47%' : '63%')
  }
  return (
    <div className="handle">
      <button
        ref={grip}
        aria-label="Resize tools"
        onPointerDown={begin}
        onPointerMove={resize}
        onLostPointerCapture={() => {
          drag.current = null
        }}
        onClick={toggle}
      >
        <i />
      </button>
    </div>
  )
}
