import { sameDesign, titleOf, uid, useProjects } from './projects'
import { get, save } from './storage'
import { ensureThemes } from './catalogue'
import { useSelection } from './selection'
import { readDraftId, writeLocation, followExternalHash } from './navigation'
import { Editor } from './editor'
import { Gallery } from './gallery'
import { sampleArt } from './samples'
import { useState, useLayoutEffect, useEffect, useRef, useMemo, createContext, useContext, memo } from 'react'
import { createRoot } from 'react-dom/client'
import { Color } from './colour'
import { Popups, ManualCopy } from './dialogs'
import { Menu, FontField, paletteOptions, shapeOptions, motionOptions } from './pickers'
import { useWindowSize } from './panels'
import {
  Switch,
  Frame,
  Slide as SomnusSlide,
  SegmentedTabs,
  FilterPills,
  UnderlineTabs,
  SearchField,
} from '../vendor/somnus.js'
import {
  RotateCcw,
  Shuffle,
  Star,
  X,
  Trash2,
  Upload,
  Play,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
} from 'lucide-react'
import { paint, stageDocument } from '../stage.js'
import { previewType } from './preview-type.mjs'
import {
  EFFECTS,
  EFFECT_SLOTS,
  OPTIONS,
  PRESETS,
  FILLS,
  BLENDS,
  TARGETS,
  TARGET_VIEWS,
  writeEffects,
  reduceMotion,
  roles,
  CSS_LIMIT,
} from '../customize.mjs'
import {
  kit,
  all,
  palettes,
  art,
  code,
  name,
  seeds,
  fresh,
  compile,
  checked,
  roleHex,
  roleOverrides,
  importedProject,
  openHash,
  hash,
} from './model'
import { newReleases, searchTerms } from './families.mjs'
import { roll, harmony, seedColours } from './fixtures'
const releases = newReleases(all)
const Context = createContext(null),
  useStudio = () => useContext(Context)

const contains = (text, q) =>
  q
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((word) => text.toLowerCase().includes(word))
function Button({ icon: Icon, label, children, solid = false, className = '', ...rest }) {
  return (
    <button
      type="button"
      className={'sn-btn ' + (solid ? 'sn-solid ' : '') + (!children ? 'icon ' : '') + className}
      title={label}
      aria-label={label}
      {...rest}
    >
      {Icon && <Icon size={17} />}
      {children}
    </button>
  )
}
function Tabs({ items, value, set, title, variant = 'segment' }) {
  const Component = variant === 'pills' ? FilterPills : variant === 'line' ? UnderlineTabs : SegmentedTabs
  return (
    <div
      className={'tabs ' + variant}
      data-custom={!items.includes(value) || undefined}
      role="group"
      aria-label={title}
      onKeyDown={moveFocus}
    >
      <Component
        items={items}
        initial={items.indexOf(value)}
        onChange={(i) => items[i] !== value && set(items[i])}
      />
    </div>
  )
}
export function moveFocus(event) {
  if (event.ctrlKey || event.metaKey || event.altKey || !event.target.matches('button')) return
  const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[event.key]
  if (!delta) return
  const options = Array.from(event.currentTarget.querySelectorAll('button:enabled'))
  const index = options.indexOf(event.target)
  if (index < 0) return
  event.preventDefault()
  const next = options[(index + delta + options.length) % options.length]
  next.focus()
  return next
}
function Toggle({ title, value, onChange }) {
  return (
    <div className="toggle">
      <Switch initial={value} label={title} onChange={onChange} />
    </div>
  )
}
function Filter({ title, value, set, enter }) {
  return (
    <div
      className="filter"
      role="group"
      aria-label={title}
      onClick={(event) => {
        if (!event.target.closest('button,input')) event.currentTarget.querySelector('input').focus()
      }}
    >
      <SearchField
        initial={value}
        onChange={set}
        onSearch={enter}
        placeholder={title === 'Search effects' ? 'Search…' : title + '…'}
      />
    </div>
  )
}
function Dots({ colors }) {
  return (
    <div className="dots">
      {colors.map((c, i) => (
        <i key={i} style={{ background: c }} />
      ))}
    </div>
  )
}
function PreviewFrame({ transitionKey = '', ...props }) {
  const { still } = useStudio()
  const key = [transitionKey, props.view, props.mode].join('/')
  const last = useRef()
  const [leaving, retire] = useState(null)
  const previous = last.current
  const changed = previous && previous.key !== key
  const frame = changed ? previous.frame + 1 : (previous?.frame ?? 0)
  const bottom = changed ? previous : leaving
  useLayoutEffect(() => {
    last.current = { key, props, frame }
    if (changed || (still && leaving)) retire(still ? null : previous)
  })
  // The outgoing preview can keep painting SVG animations behind the new
  // one. Drop it on the last fade frame, with a fallback for cancelled fades.
  useLayoutEffect(() => {
    if (!leaving) return
    const timeout = setTimeout(() => retire(null), 260)
    return () => clearTimeout(timeout)
  }, [leaving])
  const fade = !still && bottom && bottom.frame !== frame
  return (
    <>
      {fade && <Stage key={bottom.frame} {...bottom.props} inactive />}
      <Stage key={frame} {...props} still={still} onArrive={fade ? () => retire(null) : undefined} />
    </>
  )
}
function Stage({ theme, mode, view, phone, still, inactive, onArrive }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current,
      doc = el.contentDocument
    doc.open()
    doc.write(
      stageDocument(view).replace(
        '<head>',
        `<head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; font-src data:">`,
      ),
    )
    doc.close()
    previewType(doc)
    const resize = () => {
      const w = el.parentElement.clientWidth,
        h = el.parentElement.clientHeight
      if (!w || !h) return
      const f =
        phone && view !== 'controls'
          ? Math.min(1, w / 428, Math.max(w / 800, h / (view === 'draft' ? 440 : 565)))
          : Math.min(1.42, w / (w < 490 ? 580 : 1100), h / (view === 'program' ? 746 : 680))
      Object.assign(el.style, {
        width: Math.ceil(w / f) + 'px',
        height: Math.ceil(h / f) + 'px',
        transform: 'scale(' + f + ')',
      })
    }
    const obs = new ResizeObserver(resize)
    obs.observe(el.parentElement)
    resize()
    return () => obs.disconnect()
  }, [view, phone])
  useLayoutEffect(() => {
    const doc = ref.current.contentDocument
    paint(doc, still ? { ...theme, css: reduceMotion(theme.css || '') } : theme, mode)
  }, [theme, mode, view, phone, still])
  useLayoutEffect(() => {
    if (!still) return
    const doc = ref.current.contentDocument
    const style = doc.createElement('style')
    style.textContent =
      '@layer studioMotion {*,*::before,*::after{animation-play-state:paused!important;transition:none!important}}'
    doc.head.append(style)
    return () => style.remove()
  }, [still, view, phone])
  return (
    <iframe
      ref={ref}
      aria-hidden={inactive}
      className={onArrive ? 'crossfade' : undefined}
      onAnimationEnd={onArrive}
      sandbox="allow-same-origin"
      title="T3 Code preview"
      tabIndex={-1}
    />
  )
}
function Slide({ min = 0, max = 100, value, ...props }) {
  const progress = (value - min) / (max - min)
  return (
    <div className="adjustment" style={{ '--progress': 100 * progress + '%' }}>
      <SomnusSlide min={min} max={max} value={value} {...props} />
    </div>
  )
}
function Setting({ id }) {
  const { s, model, option } = useStudio(),
    spec = OPTIONS[id],
    value = model.values[id] ?? spec.default ?? spec.min ?? ''
  const set = (v) => option(id, v),
    label = spec.label
  return (
    <div className={'setting ' + (spec.kind === 'font' ? 'fontSetting' : '')} title={spec.help}>
      <div className="grow">
        {spec.kind === 'boolean' ? (
          <Toggle title={label} value={value} onChange={set} />
        ) : spec.kind === 'color' ? (
          <Color title={label} value={value} onChange={set} />
        ) : spec.kind === 'number' ? (
          <Slide
            label={label}
            value={value}
            min={spec.min}
            max={spec.max}
            step={spec.step}
            unit={spec.unit}
            set={set}
          />
        ) : spec.kind === 'font' ? (
          <FontField label={label} value={value} mono={spec.mono} onChange={set} />
        ) : (
          <label>
            {label}
            <input className="sn-field" value={value} onChange={(e) => set(e.target.value)} />
          </label>
        )}
      </div>
      <Button
        icon={RotateCcw}
        label={'Reset ' + label}
        disabled={!Object.hasOwn(s.options, id)}
        onClick={() => set(undefined)}
      />
    </div>
  )
}
const groups = {
  Design: [
    'corners',
    'glass',
    'glaze',
    'outline',
    'pills',
    'cardCorners',
    'controlCorners',
    'buttonCorners',
    'shadows',
    'lines',
    'composerCorners',
    'rowCorners',
    'messageWidth',
    'messagePad',
  ],
  Colour: ['accent', 'accent2', 'tint', 'hue', 'saturation', 'wash', 'glow', 'trail'],
  Type: [
    'font',
    'readingFont',
    'headingFont',
    'codeFont',
    'textSize',
    'leading',
    'tracking',
    'weight',
    'codeSize',
    'ligatures',
  ],
  Motion: ['motion', 'backdrop', 'speed', 'emblem', 'pace', 'bounce'],
}
function Roles() {
  const { s, model, option } = useStudio()
  const [expanded, setExpanded] = useState(false)
  const [q, search] = useState('')
  const [both, setBoth] = useState(false)
  const [scope, setScope] = useState('One role')
  const list = useRef(null)
  const single = scope === 'One role'
  const optionKey = single ? 'tokens' : 'colors'
  const available = useMemo(() => {
    if (single || !s.options.tokens) return roles(model.theme)
    const options = { ...s.options }
    delete options.tokens
    return roles(compile({ ...s, options }).theme)
  }, [s, model, single])
  const mode = available[s.mode] ? s.mode : model.theme.appearance
  const other = mode === 'light' ? 'dark' : 'light'
  const modes = both && available[other] ? [mode, other] : [mode]
  const overrides = roleOverrides(s.options[optionKey], Object.keys(available))
  const matches = Object.entries(available[mode]).filter(([k]) => contains(k, q))
  useLayoutEffect(() => {
    if (!expanded || !q.trim()) return
    const root = list.current
    const scroller = root.closest('.scroller')
    const showResult = () => {
      const filter = root.querySelector('.filter')
      if (!filter) return
      const area = scroller.getBoundingClientRect()
      const start = filter.getBoundingClientRect().top - area.top
      const end = filter.nextElementSibling.getBoundingClientRect().bottom - area.bottom
      if (end > -12) scroller.scrollTop += Math.max(0, Math.min(end + 12, start - 10))
    }
    showResult()
    const adjust = new ResizeObserver(() => {
      if (root.querySelector('input:focus')) showResult()
    })
    adjust.observe(scroller)
    return () => adjust.disconnect()
  }, [expanded, q, scope])
  function set(key, value) {
    for (const target of modes) {
      if (!Object.hasOwn(available[target], key)) continue
      const id = target + '.' + key
      if (value) overrides.set(id, value)
      else overrides.delete(id)
    }
    option(
      optionKey,
      Array.from(overrides)
        .map(([k, v]) => k + '=' + v)
        .join(',') || undefined,
    )
  }
  return (
    <details className="roleList" ref={list} onToggle={(e) => setExpanded(e.currentTarget.open)}>
      <summary>Individual colour roles</summary>
      {expanded && (
        <>
          <Tabs title="Replace colour in" items={['One role', 'All matches']} value={scope} set={setScope} />
          {!single && (
            <p>
              Changes the same colour in surfaces and artwork. Opacity stays the same. Individual roles take
              priority.
            </p>
          )}
          {available[other] && <Toggle title="Apply to both modes" value={both} onChange={setBoth} />}
          <Filter
            title="Find roles"
            value={q}
            set={search}
            enter={() => list.current.querySelector('.spk-trigger')?.focus()}
          />
          {matches.length === 0 && <p role="status">No matching roles</p>}
          {matches.map(([k, v]) => (
            <div key={k} className="setting">
              <Color
                alpha={single}
                title={k}
                value={roleHex(v, single)}
                pairedValue={both && available[other]?.[k] ? roleHex(available[other][k], single) : undefined}
                onChange={(val) => set(k, val)}
              />
              <Button
                label={'Restore ' + k}
                icon={RotateCcw}
                disabled={!modes.some((mode) => overrides.has(mode + '.' + k))}
                onClick={() => set(k)}
              />
            </div>
          ))}
          {overrides.size > 0 && (
            <Button icon={RotateCcw} onClick={() => option(optionKey, undefined)}>
              {single ? 'Reset individual roles' : 'Reset matching colours'}
            </Button>
          )}
        </>
      )}
    </details>
  )
}
export function AdvancedSection() {
  const { tab, setTab } = useStudio()
  return (
    <Menu
      label="Advanced section"
      options={[...Object.keys(groups), 'Layers', 'CSS']}
      value={tab}
      onChange={setTab}
    />
  )
}
function Advanced() {
  const { s, model, option, patch, change, tab, setPalette } = useStudio()
  return (
    <div className="fields">
      {tab === 'Design' && (
        <>
          <h3>Mix parts</h3>
          <label>
            Palette
            <Menu label="Palette" mode={s.mode} options={paletteOptions} value={s.id} onChange={setPalette} />
          </label>
          {['form', 'feel'].map((key, i) => (
            <label key={key}>
              {i ? 'Motion' : 'Shape'}
              <Menu
                label={i ? 'Motion' : 'Shape'}
                value={s.parts[key] || ''}
                options={i ? motionOptions : shapeOptions}
                onChange={(v) => {
                  const parts = { ...s.parts }
                  if (v) parts[key] = v
                  else delete parts[key]
                  change({ ...s, parts })
                }}
              />
            </label>
          ))}
          <Toggle title="Keep drawing colours" value={s.own} onChange={(own) => change({ ...s, own })} />
          <Menu
            label="Apply preset"
            value=""
            options={[
              ['', 'Apply preset…'],
              ...Object.entries(PRESETS)
                .filter(([k]) => k !== 'shipped')
                .map(([k, p]) => [k, p.label]),
            ]}
            onChange={(v) => v && patch(PRESETS[v].options)}
          />
        </>
      )}
      {tab === 'Colour' && <Roles />}
      {tab === 'Layers' ? (
        <LayerPanel />
      ) : tab === 'CSS' ? (
        <>
          <p>Custom CSS is included in project backups and JSON exports.</p>
          <textarea
            className="sn-field"
            aria-label="Custom CSS"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            rows="12"
            value={s.options.css || ''}
            placeholder=".chat-markdown { … }"
            onChange={(e) => option('css', e.target.value)}
          />
          <small>
            {model.theme.css.length.toLocaleString()} / {CSS_LIMIT.toLocaleString()} characters
          </small>
        </>
      ) : (
        groups[tab].map((key) => <Setting key={key} id={key} />)
      )}
    </div>
  )
}
const layerFields = {
  Aurora: ['a', 'b', 'opacity', 'size', 'x', 'y'],
  Gradient: ['a', 'b', 'opacity', 'angle'],
  Spotlight: ['a', 'b', 'opacity', 'size', 'x', 'y'],
  Sweep: ['a', 'b', 'opacity', 'x', 'y', 'angle'],
  Grid: ['a', 'b', 'opacity', 'spacing', 'x', 'y'],
  Dots: ['a', 'opacity', 'spacing', 'x', 'y'],
  Stripes: ['a', 'b', 'opacity', 'spacing', 'angle'],
  Image: ['opacity', 'size', 'x', 'y'],
}
const layerSliders = {
  opacity: { label: 'Opacity', unit: '%' },
  x: { label: 'Horizontal position', unit: '%' },
  y: { label: 'Vertical position', unit: '%' },
  angle: { label: 'Angle', unit: '°', max: 360 },
  size: { label: 'Size', unit: '%', min: 2, max: 300 },
  spacing: { label: 'Spacing', unit: 'px', min: 2, max: 300 },
}
const layerSelection = new WeakMap()
function LayerPanel() {
  const { s, model, option, change, notify, still } = useStudio(),
    { layers } = model
  const stack = useRef(null)
  const imageReady = useRef(null)
  const reveal = useRef(false)
  const [index, setActiveLayer] = useState(0),
    idx = Math.min(layerSelection.get(s.options) ?? index, layers.length - 1),
    layer = layers[idx]
  useLayoutEffect(() => {
    if (idx < 0) return
    layerSelection.set(s.options, idx)
    setActiveLayer(idx)
  }, [s.options, idx])
  useLayoutEffect(() => {
    imageReady.current = add
    if (!reveal.current || !stack.current) return
    reveal.current = false
    const heading = stack.current
    const scroller = heading.closest('.scroller')
    const toolbar = heading.nextElementSibling
    const viewport = scroller.getBoundingClientRect()
    if (toolbar.getBoundingClientRect().bottom > viewport.bottom - 8) {
      scroller.scrollBy({
        top: heading.getBoundingClientRect().top - viewport.top - 8,
        behavior: still ? 'instant' : 'smooth',
      })
    }
  })
  const store = (ls) => option('layers', ls.length ? JSON.stringify(ls) : undefined)
  const edit = (patch) => store(layers.map((l, i) => (i === idx ? { ...l, ...patch } : l)))
  const move = (d) => {
    const next = layers.slice()
    next.splice(idx + d, 0, ...next.splice(idx, 1))
    setActiveLayer(idx + d)
    store(next)
  }
  function add(kind, src) {
    const next = {
      kind,
      target: 'Conversation',
      a: model.values.accent.slice(0, 7),
      b: (model.values.accent2 || '#ff9966').slice(0, 7),
      angle: 125,
      blend: 'normal',
      opacity: 38,
      mode: 'both',
      size: kind === 'Grid' ? 40 : 100,
      x: 50,
      y: 45,
      src,
    }
    reveal.current = true
    setActiveLayer(0)
    store([next, ...layers])
  }
  async function image(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      const bmp = await createImageBitmap(file),
        canvas = document.createElement('canvas'),
        scale = Math.min(1, 780 / Math.max(bmp.width, bmp.height))
      canvas.width = Math.max(1, Math.round(bmp.width * scale))
      canvas.height = Math.max(1, Math.round(bmp.height * scale))
      canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height)
      bmp.close()
      const data = canvas.toDataURL('image/webp', 0.65)
      if (e.target.isConnected) imageReady.current('Image', data)
    } catch {
      notify('Choose a smaller PNG, JPEG or WebP image.')
    }
  }
  return (
    <div className="fields">
      <h3>Add a layer</h3>
      <div className="kinds">
        {FILLS.map((k) =>
          k === 'Image' ? (
            <label className="sn-btn file" key={k}>
              <Upload size={15} />
              Image
              <input type="file" accept="image/png,image/webp,image/jpeg" onChange={image} />
            </label>
          ) : (
            <Button key={k} onClick={() => add(k)}>
              {k}
            </Button>
          ),
        )}
      </div>
      {layer && (
        <>
          <h3 ref={stack}>Layer stack</h3>
          <div className="row layerTools">
            <Menu
              label="Current layer"
              value={idx}
              onChange={(v) => {
                layerSelection.set(s.options, +v)
                setActiveLayer(+v)
              }}
              options={layers.map((l, i) => [i, i + 1 + ' · ' + l.kind + (l.hidden ? ' · Hidden' : '')])}
            />
            <Button label="Move layer up" icon={ArrowUp} disabled={!idx} onClick={() => move(-1)} />
            <Button
              label="Move layer down"
              icon={ArrowDown}
              disabled={idx === layers.length - 1}
              onClick={() => move(1)}
            />
            <Button
              label={layer.hidden ? 'Show layer' : 'Hide layer'}
              icon={layer.hidden ? EyeOff : Eye}
              onClick={() => edit({ hidden: !layer.hidden })}
            />
            <Button
              icon={Trash2}
              label="Delete layer"
              onClick={() => store(layers.filter((_, i) => i !== idx))}
            />
          </div>
          <label>
            Apply to
            <Menu
              label="Layer target"
              value={layer.target}
              options={Object.keys(TARGETS)}
              onChange={(target) => {
                const view = Object.entries(TARGET_VIEWS).find(([, v]) => Object.hasOwn(v, target))?.[0]
                change({
                  ...s,
                  frame: view || s.frame,
                  options: {
                    ...s.options,
                    layers: JSON.stringify(layers.map((l, i) => (i === idx ? { ...l, target } : l))),
                  },
                })
              }}
            />
          </label>
          <Tabs
            title="Layer mode"
            items={['Both', 'Dark', 'Light']}
            value={layer.mode[0].toUpperCase() + layer.mode.slice(1)}
            set={(v) => edit({ mode: v.toLowerCase() })}
          />
          <Menu
            label="Blend mode"
            options={BLENDS}
            value={layer.blend}
            onChange={(blend) => edit({ blend })}
          />
          {layerFields[layer.kind].map((field) => {
            const key = field === 'spacing' ? 'size' : field
            const set = (value) => edit({ [key]: value })
            if (key === 'a' || key === 'b')
              return (
                <Color
                  key={key}
                  title={key === 'a' ? 'First colour' : 'Second colour'}
                  value={layer[key]}
                  onChange={set}
                />
              )
            return <Slide key={key} {...layerSliders[field]} value={layer[key]} set={set} />
          })}
          {layer.kind === 'Image' && <small>At 100%, the image fills the available area.</small>}
        </>
      )}
    </div>
  )
}
function Quick({ section }) {
  const { s, model, patch, option, setPalette } = useStudio()
  const val = model.values,
    a = val.accent.slice(0, 7),
    second = val.accent2 || a
  const lines =
    section === 'Type'
      ? [['textSize', 'Reading size', ['Small', 'Default', 'Large'], [0.9, 1, 1.2]]]
      : [
          ['corners', 'Corners', ['Square', 'Soft', 'Round'], [0, 1, 1.6]],
          ['shadows', 'Shadows', ['Flat', 'Soft', 'Deep'], [0, 1, 2]],
        ]
  if (section === 'Colours')
    return (
      <div className="fields">
        <h3>Starting palette</h3>
        <div className="palettes">
          {[
            ['Quiet', 'coal-dust'],
            ['Crisp', 'ultramarine'],
            ['Warm', 'apricot-jam'],
            ['Deep', 'plunge'],
          ].map(([label, slug]) => {
            const id = 't3-' + slug
            return (
              <button key={id} aria-pressed={s.id === id} onClick={() => setPalette(id)}>
                <Dots colors={palettes.get(id)[s.mode]} />
                {label}
              </button>
            )
          })}
        </div>
        <h3>Accent colours</h3>
        <div className="seeds">
          {seeds.map((color) => (
            <button
              key={color}
              aria-label={'Use ' + color}
              aria-pressed={color === a}
              onClick={() => patch(seedColours(color, 55))}
            >
              <i style={{ background: color }} />
            </button>
          ))}
        </div>
        <Color title="Main" value={a} onChange={(v) => patch({ accent: v, tint: v })} />
        <Color title="Second" value={second} onChange={(v) => option('accent2', v)} />
        <Button
          icon={Shuffle}
          onClick={() =>
            option(
              'accent2',
              roll(
                [41, 90, 153, 225, 314].map((d) => harmony(a, d)).filter((v) => v !== second && v !== a),
              ) || roll(seeds.filter((v) => v !== second)),
            )
          }
        >
          New pairing
        </Button>
      </div>
    )
  return (
    <div className="fields">
      {section === 'Type' && (
        <FontField label="Typeface" value={s.options.font} onChange={(v) => option('font', v)} />
      )}
      {lines.map(([k, label, choices, values]) => {
        const current = val[k] ?? OPTIONS[k].default ?? values[1]
        const choice = choices[values.indexOf(current)]
        return (
          <div key={k}>
            <h3>
              {label}
              {!choice && <small className="customValue">Custom · {current}×</small>}
            </h3>
            <Tabs
              title={label}
              items={choices}
              value={choice}
              set={(choice) => option(k, values[choices.indexOf(choice)])}
            />
          </div>
        )
      })}
      {section === 'Appearance' && (
        <>
          <Toggle title="Frosted glass" value={!!val.glass} onChange={(v) => option('glass', v)} />
          <Toggle title="Motion" value={val.motion !== false} onChange={(v) => option('motion', v)} />
        </>
      )}
    </div>
  )
}

const effects = new Map(EFFECTS.map((e) => [e.id, e]))
const labelCounts = new Map()
for (const { label } of EFFECTS) labelCounts.set(label, (labelCounts.get(label) || 0) + 1)
function effectName(e) {
  return labelCounts.get(e.label) > 1 ? e.label + ' · ' + EFFECT_SLOTS[e.slot][0] : e.label
}
const samples = new IntersectionObserver(
  (entries) => {
    for (const item of entries) {
      const el = item.target
      if (!el.isConnected) continue
      if (!item.isIntersecting) {
        el.shadowRoot?.replaceChildren()
        continue
      }
      const tree = el.shadowRoot || el.attachShadow({ mode: 'open' })
      tree.innerHTML = sampleArt(effects.get(el.dataset.sample))
    }
  },
  { rootMargin: '60px' },
)
function Sample({ id, still }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    samples.observe(el)
    return () => samples.unobserve(el)
  }, [id, still])
  return <div ref={ref} data-sample={id} inert />
}
const EffectTile = memo(function EffectTile({ e, active, favourite, still, actions }) {
  const name = effectName(e)
  return (
    <div className="fxcell">
      <button
        className="tile"
        data-effect={e.id}
        aria-label={name}
        aria-pressed={active}
        onClick={() => actions.current.selectEffect(e)}
      >
        <Sample id={e.id} still={still} />
        <span>{e.label}</span>
      </button>
      {name !== e.label && <small>{EFFECT_SLOTS[e.slot][0]}</small>}
      <Button
        className="pin"
        label={'Favourite ' + name}
        icon={Star}
        aria-pressed={favourite}
        onClick={() => actions.current.favFX(e.id)}
      />
    </div>
  )
})
function Effects() {
  const { model, still, selectEffect, fxQuery, setFxQuery, fxOnly, setFxOnly, slot, setSlot, liked, favFX } =
    useStudio()
  const tiles = useRef(null)
  const actions = useRef({ selectEffect, favFX })
  useLayoutEffect(() => {
    actions.current = { selectEffect, favFX }
  }, [selectEffect, favFX])
  const list = EFFECTS.filter(
    (e) =>
      (!fxOnly || liked.includes(e.id)) &&
      (slot === 'all' || e.slot === slot) &&
      contains([e.label, e.tags, e.id, EFFECT_SLOTS[e.slot][0]].join(' '), fxQuery),
  )
  return (
    <section className="fxPanel">
      <div className="row">
        <Button
          label="Favourite presets"
          icon={Star}
          aria-pressed={fxOnly}
          onClick={() => setFxOnly(!fxOnly)}
        />
        <Filter
          title="Search effects"
          value={fxQuery}
          set={setFxQuery}
          enter={() => requestAnimationFrame(() => tiles.current?.querySelector('.tile')?.focus())}
        />
      </div>
      <Menu
        label="Component"
        value={slot}
        onChange={setSlot}
        options={[['all', 'All parts'], ...Object.entries(EFFECT_SLOTS).map(([k, v]) => [k, v[0]])]}
      />
      <div className="tiles fx" ref={tiles}>
        {list.map((e) => (
          <EffectTile
            key={e.id}
            e={e}
            actions={actions}
            still={still}
            active={model.mix.some((p) => p.id === e.id)}
            favourite={liked.includes(e.id)}
          />
        ))}
        {!list.length && (
          <p role="status">
            {fxOnly && !liked.length ? 'Star an effect to save it here.' : 'No matching effects.'}
          </p>
        )}
      </div>
    </section>
  )
}
function Mix() {
  const {
    s,
    change,
    model,
    activeEffect: pick,
    selectEffect,
    option,
    setSelected,
    view,
    replay,
    still,
  } = useStudio()
  const e = effects.get(pick?.id),
    slot = e?.slot,
    motion = model.values.motion !== false
  function tweak(part) {
    const next = { ...pick, ...part }
    change(
      {
        ...s,
        options: {
          ...s.options,
          effects: writeEffects(model.mix.map((m) => (m.id === pick.id ? next : m))),
        },
        frame: part.trigger ? (part.trigger === 'working' ? 'working' : EFFECT_SLOTS[slot][2]) : s.frame,
      },
      'fx' + Object.keys(part)[0],
    )
  }
  return (
    <section className="mix scroller fields">
      <div className="row">
        <Button label="Replay effects" icon={Play} disabled={!pick || still || !motion} onClick={replay}>
          Replay
        </Button>
        <Button icon={RotateCcw} disabled={!s.options.effects} onClick={() => option('effects', undefined)}>
          Restore
        </Button>
        <Button label="Clear mix" icon={Trash2} disabled={!pick} onClick={() => option('effects', 'none')} />
      </div>
      {!pick ? (
        <p>Choose an effect to preview it. You can combine one preset per component.</p>
      ) : (
        <>
          <div className="chips">
            {model.mix.map((p) => (
              <button
                key={p.id}
                className="sn-btn"
                aria-pressed={pick.id === p.id}
                onClick={() => {
                  setSelected(p.id)
                  const frame = p.trigger === 'working' ? 'working' : EFFECT_SLOTS[p.slot][2]
                  if (frame !== s.frame) view(frame)
                }}
              >
                {effectName(effects.get(p.id))}
              </button>
            ))}
          </div>
          <h3>
            {e.label} · {EFFECT_SLOTS[slot][0]}
          </h3>
          {e.ink.slice(0, e.id === 'rim-spectral' ? 1 : 2).map((color, i) => (
            <Color
              key={i}
              title={'Ink ' + (i + 1)}
              value={(i ? pick.two : pick.one) ? '#' + (i ? pick.two : pick.one) : color}
              onChange={(c) => tweak({ [i ? 'two' : 'one']: c.slice(1) })}
            />
          ))}
          {(['inlay', 'field', 'weather', 'companion', 'halo', 'rim'].includes(slot) ||
            (['row', 'glass', 'print', 'code'].includes(slot) && e.art.includes('--ts-'))) && (
            <Slide
              label={slot === 'companion' ? 'Size' : 'Strength'}
              value={pick.amount}
              min={5}
              max={180}
              unit="%"
              set={(amount) => tweak({ amount })}
            />
          )}
          {!['type', 'row', 'glass', 'print', 'code'].includes(slot) &&
            (motion ? (
              <Slide
                label="Speed"
                value={pick.rate}
                min={20}
                max={300}
                unit="%"
                set={(rate) => tweak({ rate })}
              />
            ) : (
              <p>Turn on Motion in Style to animate this effect.</p>
            ))}
          {(['inlay', 'field', 'weather', 'companion', 'halo', 'rim'].includes(slot) ||
            (motion && ['box', 'send'].includes(slot))) && (
            <Menu
              label="When to show"
              options={[
                ['all', 'Always'],
                ['focus', 'While typing'],
                ['working', 'While working'],
              ]}
              value={pick.trigger}
              onChange={(trigger) => tweak({ trigger })}
            />
          )}
          <Button icon={X} onClick={() => selectEffect(e)}>
            Remove {e.label}
          </Button>
        </>
      )}
    </section>
  )
}
function useMedia(query) {
  const [match, set] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const m = matchMedia(query)
    const update = () => set(m.matches)
    m.addEventListener('change', update)
    return () => m.removeEventListener('change', update)
  }, [query])
  return match
}

export {
  Toggle,
  Button,
  Dots,
  Tabs,
  Menu,
  Filter,
  PreviewFrame,
  Quick,
  Advanced,
  LayerPanel,
  Effects,
  Mix,
  useStudio,
}
function App({ initial, restored }) {
  const phone = useMedia(
      '(max-width: 850px), (max-width: 1050px) and (max-height: 520px) and (orientation: landscape)',
    ),
    dark = useMedia('(prefers-color-scheme: dark)'),
    reduce = useMedia('(prefers-reduced-motion: reduce)')
  useWindowSize(phone)
  const [home, showHome] = useState('Explore'),
    [feature, setFeature] = useState(0),
    [featureMode, setFeatureMode] = useState(null),
    [cardMode, setCardMode] = useState('Default')
  const [editing, setEditing] = useState(!!location.hash),
    [s, setProject] = useState(() =>
      restored ? { ...restored.state, mode: initial.state.mode, frame: initial.state.frame } : initial.state,
    )
  const [index, setIndex] = useState(initial.page === 2 ? 3 : initial.advanced ? 5 : 0),
    [tab, setTab] = useState('Design')
  const [dialog, setDialog] = useState(null),
    [manual, setManual] = useState(null),
    [status, setStatus] = useState(''),
    [compare, setCompare] = useState(false),
    [focus, setFocus] = useState(false)
  const [query, setQuery] = useState(''),
    [find, setFind] = useState(''),
    [filter, setFilter] = useState('All'),
    [family, setFamily] = useState('All families')
  const [slot, setSlot] = useState('all'),
    [fxQuery, setFxQuery] = useState(''),
    [fxOnly, setFxOnly] = useState(false),
    [selected, setSelected] = useState(''),
    [mixTab, setMixTab] = useState('Browse')
  const [limit, more] = useState(40)
  const [themeMode, setThemeMode] = useState(() => get('surface', 'Dark')),
    [calm, setCalm] = useState(() => get('calm', false))
  const [draft, setDraft] = useState(() => restored?.id || (initial.create ? uid() : null))
  const { drafts, stars, star, liked, favFX, savedStatus, report, openProject, store, remove } = useProjects(
    restored,
    notify,
  )
  const { select, waiting, cancel, pending } = useSelection(notify)
  const past = useRef([]),
    future = useRef([]),
    last = useRef(''),
    pendingSave = useRef(null),
    timer = useRef(),
    importRef = useRef(),
    scroll = useRef(0),
    galleryFocus = useRef('')
  const studioMode = themeMode === 'System' ? (dark ? 'dark' : 'light') : themeMode.toLowerCase()
  const dirty = !!draft,
    tool = index === 5 ? 'Advanced' : '',
    page = index === 3 ? 2 : dirty ? 1 : 0
  const model = useMemo(() => compile(s), [s]),
    scene = art.get(s.parts.scene || s.id),
    activeEffect = model.mix.find((m) => m.id === selected) || model.mix[0]
  const themes = useMemo(
    () =>
      (filter === 'New' ? releases : all).filter(
        (t) =>
          (family === 'All families' || t.group === family) &&
          (filter === 'All' ||
            filter === 'New' ||
            (filter === 'Code' && code.has(t.group)) ||
            (filter === 'Art' && !code.has(t.group) && art.get(t.id).id !== 't3-plain')) &&
          contains(searchTerms(t), query),
      ),
    [query, family, filter],
  )
  const shownThemes = useMemo(
    () => (home === 'Saved' ? themes.filter((t) => stars.includes(t.id)) : themes),
    [themes, stars, home],
  )
  const scenes = useMemo(
    () =>
      kit.backdrops.filter((t) =>
        contains(searchTerms(t) + (t.id === 't3-plain' ? ' none blank' : ''), find),
      ),
    [find],
  )
  function open(kind, project) {
    cancel()
    setStatus('')
    setDialog(
      kind
        ? {
            kind,
            project,
            fromSettings: dialog?.kind === 'settings',
            anchor: dialog?.anchor || document.activeElement,
          }
        : null,
    )
  }
  function notify(msg) {
    clearTimeout(timer.current)
    setStatus(msg)
    timer.current = setTimeout(() => setStatus(''), 2700)
  }
  function clear() {
    cancel()
    setQuery('')
    setFilter('All')
    setFamily('All families')
  }
  // A backdrop can arrive after the next keystroke. Apply only the new parts to the latest edit.
  const applyParts = useRef()
  useLayoutEffect(() => {
    applyParts.current = (parts) => commit({ ...s, ...parts })
  })
  function change(next, key = '') {
    if (next.options === s.options && (next.id !== s.id || next.parts !== s.parts)) {
      const updated = { id: next.id, parts: next.parts }
      if (next.frame !== s.frame) updated.frame = next.frame
      select(next, () => applyParts.current(updated), true)
      return
    }
    if (!waiting.current?.part || next.parts !== s.parts) cancel()
    commit(next, key)
  }
  function commit(next, key = '') {
    if (s.id !== next.id && !next.originalId) next = { ...next, originalId: s.originalId || s.id }
    if (sameDesign(s, next)) {
      if (s.frame !== next.frame || s.mode !== next.mode) setProject(next)
      return
    }
    if (!draft && key !== 'name')
      next = { ...next, options: { ...next.options, name: next.options.name || name(s.id) } }
    try {
      checked(next)
    } catch (e) {
      notify(e.message)
      return
    }
    if (!key || last.current !== key || typeof next.options[key] === 'boolean')
      past.current = [...past.current.slice(-79), s]
    last.current = key
    future.current = []
    if (!draft) setDraft(uid())
    setProject(next)
  }
  function historyMove(from, to) {
    cancel()
    if (!from.current.length) return
    to.current.push(s)
    setProject(from.current.pop())
    last.current = ''
  }
  function patch(values) {
    const options = { ...s.options, ...values }
    for (const k in options) if (options[k] == null || (options[k] === '' && k !== 'name')) delete options[k]
    change({ ...s, options }, Object.keys(values).length === 1 ? Object.keys(values)[0] : '')
  }
  const option = (k, v) => patch({ [k]: v })
  function preview(values) {
    if (!waiting.current?.part) cancel()
    setProject({ ...s, ...values })
  }
  const mode = () => preview({ mode: s.mode === 'dark' ? 'light' : 'dark' })
  const view = (frame) => preview({ frame })
  function flush() {
    return pendingSave.current?.() ?? savedStatus !== 'Unsaved'
  }
  function enter(state, id, advanced = false) {
    past.current = []
    future.current = []
    last.current = ''
    setFind('')
    setFxOnly(false)
    setFxQuery('')
    setSlot('all')
    setSelected('')
    setMixTab('Browse')
    setTab('Design')
    setIndex(advanced ? 5 : 0)
    setFocus(false)
    setCompare(false)
    openProject(id)
    setDraft(id)
    setProject(state)
    setEditing(true)
    open('')
    setStatus('')
  }
  function choose(id, mode) {
    const next = fresh(id, mode)
    select(next, () => enter(next, null))
  }
  function start(state, id, advanced = false) {
    select(state, () => enter(state, id || uid(), advanced))
  }
  function backToGallery() {
    cancel()
    if (!flush()) return open('leave')
    discardChanges()
  }
  function discardChanges() {
    openProject(null)
    setDraft(null)
    setEditing(false)
    report('')
    setFocus(false)
    open('')
    setStatus('')
  }
  function setPalette(id) {
    if (id === s.id) return cancel()
    change({ ...s, id, parts: { ...s.parts, scene: s.parts.scene || s.id } })
  }
  function setScene(id) {
    if (id === scene.id) return cancel()
    change({ ...s, parts: { ...s.parts, scene: id }, frame: id === 't3-plain' ? 'program' : 'draft' })
  }
  function catalogStep(dir) {
    if (dirty) return
    const list = shownThemes
    if (!list.length) return
    // A request can finish between two clicks, before React has painted
    // the new project. Continue from the selection shown by the picker.
    const target = waiting.current?.state.id || pending?.id || s.id
    const n = list.findIndex((t) => t.id === target)
    const next = n === -1 ? (dir > 0 ? 0 : list.length - 1) : (n + dir + list.length) % list.length
    if (list[next].id === s.id) return cancel()
    const state = fresh(list[next].id, s.mode)
    select(state, () => setProject(state))
  }
  function step(dir) {
    if (!scenes.length) return
    const target = waiting.current?.state.parts.scene || pending?.parts.scene || scene.id
    const n = scenes.findIndex((t) => t.id === target)
    setScene(scenes[n < 0 ? (dir > 0 ? 0 : scenes.length - 1) : (n + dir + scenes.length) % scenes.length].id)
  }
  function selectEffect(e) {
    const exists = model.mix.some((p) => p.id === e.id),
      next = model.mix.filter((p) => p.slot !== e.slot)
    if (!exists) next.push(e)
    setSelected(exists ? '' : e.id)
    change({
      ...s,
      frame: exists ? s.frame : EFFECT_SLOTS[e.slot][2],
      options: { ...s.options, effects: writeEffects(next) || 'none' },
    })
  }
  function replay() {
    document.querySelectorAll('iframe').forEach((el) =>
      el.contentDocument.getAnimations().forEach((a) => {
        a.currentTime = 0
        a.play()
      }),
    )
  }
  async function copy(value, showToast = true) {
    const anchor = document.activeElement
    try {
      await navigator.clipboard.writeText(value)
      if (showToast) notify('Copied')
      return true
    } catch {
      setManual({ value, anchor })
      return false
    }
  }
  const link = useMemo(
    () => (editing ? hash(s, page, index === 5, dirty) : ''),
    [editing, s, page, index, dirty],
  )
  useLayoutEffect(() => {
    document.documentElement.dataset.surface = studioMode
    document.documentElement.classList.toggle('still', calm || reduce)
    document.documentElement.dataset.reduce = String(calm || reduce)
    save('surface', themeMode)
    save('calm', calm)
  }, [themeMode, studioMode, calm, reduce])
  useLayoutEffect(() => {
    document.title = editing ? titleOf(s) + ' · T3 Theme Studio' : 'T3 Theme Studio · Themes for T3 Code'
    const persist = () => {
      clearTimeout(delay)
      pendingSave.current = null
      const saved = editing && draft ? store(s, draft, index === 5) : null
      if (saved && saved.id !== draft) {
        setDraft(saved.id)
        setProject(saved.state)
      }
      writeLocation(link, saved?.id || draft)
      return !editing || !draft || Boolean(saved)
    }
    let delay
    const input = document.activeElement
    if (editing && draft && input?.matches('input:not([type=file]), textarea')) {
      if (readDraftId() !== draft) writeLocation(link, draft)
      pendingSave.current = persist
      report('Saving…')
      delay = setTimeout(persist, 220)
    } else persist()
    return () => {
      clearTimeout(delay)
      pendingSave.current = null
    }
  }, [s, editing, draft, link])
  useEffect(() => {
    const finish = () => pendingSave.current?.()
    const hide = () => {
      if (document.hidden) finish()
    }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', finish)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('pagehide', finish)
    }
  }, [])
  const undo = () => historyMove(past, future),
    redo = () => historyMove(future, past)
  useEffect(() => {
    const key = (e) => {
      if (
        e.defaultPrevented ||
        dialog ||
        manual ||
        e
          .composedPath()
          .some((node) => node.matches?.('[data-radix-popper-content-wrapper],[role=listbox],[role=dialog]'))
      )
        return
      if (e.isComposing) return
      if (e.target.matches('input:not([type=range]),textarea,select,[contenteditable=true]')) {
        if (e.key === 'Escape') e.target.blur()
        return
      }
      if (e.key === 'Escape') {
        if (focus) setFocus(false)
        else if (compare) setCompare(false)
        else if (editing) backToGallery()
        return
      }
      if (e.key === '/') {
        e.preventDefault()
        document.querySelector('.filter input')?.focus()
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        if (
          e.metaKey ||
          e.ctrlKey ||
          e.altKey ||
          e.target.closest('button,a,input,summary,[role=slider],[role=combobox],[role=switch]')
        )
          return
        e.preventDefault()
        const d = e.key === 'ArrowRight' ? 1 : -1
        if (editing) index === 1 ? step(d) : catalogStep(d)
        else if (home === 'Explore') setFeature((feature + 5 + d) % 5)
      }
      if (editing && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        e.shiftKey ? redo() : undo()
      }
    }
    const finish = () => {
      last.current = ''
      pendingSave.current?.()
    }
    window.addEventListener('keydown', key)
    window.addEventListener('hashchange', followExternalHash)
    window.addEventListener('pointerup', finish)
    window.addEventListener('focusout', finish)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('hashchange', followExternalHash)
      window.removeEventListener('pointerup', finish)
      window.removeEventListener('focusout', finish)
    }
  })
  const state = {
    s,
    page,
    tool,
    index,
    setIndex,
    tab,
    setTab,
    model,
    scene: art.get(pending?.parts.scene) || scene,
    loading: !!pending,
    phone,
    stars,
    star,
    liked,
    favFX,
    query,
    setQuery,
    find,
    setFind,
    filter,
    setFilter,
    family,
    setFamily,
    fxQuery,
    setFxQuery,
    fxOnly,
    setFxOnly,
    slot,
    setSlot,
    mixTab,
    setMixTab,
    activeEffect,
    selected,
    setSelected,
    selectEffect,
    shownThemes,
    clear,
    cancel,
    scenes,
    themes,
    step,
    mode,
    view,
    themeMode,
    setThemeMode,
    calm,
    still: calm || reduce,
    setCalm,
    focus,
    setFocus,
    compare,
    setCompare,
    open,
    dialog,
    start,
    choose,
    change,
    patch,
    option,
    setScene,
    setPalette,
    copy,
    notify,
    status,
    savedStatus,
    drafts,
    remove,
    saveCopy: (state) => store(state, uid(), index === 5, true),
    discardChanges,
    replay,
    reset: () => open('reset'),
    confirmReset: () =>
      change({
        ...s,
        id: s.originalId || s.id,
        parts: {},
        options: s.options.name ? { name: s.options.name } : {},
        own: false,
      }),
    editing,
    home,
    showHome,
    limit,
    more,
    feature,
    setFeature,
    featureMode: featureMode || studioMode,
    setFeatureMode,
    galleryFocus,
    scroll,
    importRef,
    cardMode,
    setCardMode,
    catalogStep,
    dirty,
    undo,
    redo,
    canUndo: !!past.current.length,
    canRedo: !!future.current.length,
    backToGallery,
  }

  async function readFile(e) {
    try {
      cancel()
      const item = e.target.files[0]
      if (!item) return
      if (item.size > 2000000) throw Error('Choose a project under 2 MB.')
      const { state, advanced } = await importedProject(JSON.parse(await item.text()))
      start(state, null, advanced)
    } catch (err) {
      notify(err.name === 'SyntaxError' ? 'This file could not be read as JSON.' : err.message)
    } finally {
      e.target.value = ''
    }
  }
  return (
    <Context.Provider value={state}>
      <Frame className="studio" style={{ width: '100%' }}>
        {editing ? <Editor /> : <Gallery />}
        <input type="file" ref={importRef} hidden accept=".json,.t3studio" onChange={readFile} />
        <Popups />
        <ManualCopy content={manual} close={() => setManual(null)} />
        {pending && <output className="toast fetching">Loading theme…</output>}
        {status && !dialog && !pending && <output className="toast">{status}</output>}
      </Frame>
    </Context.Provider>
  )
}
async function launch() {
  const initial = openHash()
  const id = readDraftId()
  const restored =
    id && location.hash
      ? get('drafts', []).find((d) => d.id === id && d.state?.id === initial.state.id)
      : null
  const state = restored?.state || initial.state
  await ensureThemes(state)
  checked(state)
  createRoot(document.getElementById('root')).render(<App initial={initial} restored={restored} />)
}

launch().catch((error) => {
  const message = document.querySelector('#opening span')
  message.textContent = error.message || 'This theme could not be opened.'
  document.getElementById('retry').hidden = false
})
