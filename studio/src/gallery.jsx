import { useEffect, useLayoutEffect, useRef, memo } from 'react'
import { features, getTheme } from './catalogue'
import { SlideIndicator, BuiltWithSomnus } from '../vendor/somnus.js'
import {
  Heart,
  Plus,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  ArrowRight,
  Settings2,
  Upload,
  Trash2,
  Sun,
  Moon,
  RotateCcw,
} from 'lucide-react'
import { all, palettes, byId, thumbnail, name } from './model'
import { PreviewFrame, Button, Menu, Tabs, Filter, Dots, useStudio } from './app'
const families = ['All families', ...new Set(all.map((t) => t.group))]
const panoramas = features.flatMap((id) =>
  ['light', 'dark'].map((mode) => {
    const data = getTheme(id),
      light = mode === 'light'
    const source = data.css
      .split('\n')
      .find((row) => row.startsWith(light ? ':root:not(.dark){--sx-canvas' : '.dark{--sx-canvas'))
    const layers = Object.fromEntries(
      [...(source || '').matchAll(/--sx-(art|actor|still):(url\(".*?"\))/g)].map((t) => [t[1], t[2]]),
    )
    const style = foreground => ({
      '--sky': palettes.get(id)[mode][0],
      backgroundImage: [foreground, layers.art].filter(Boolean).join(','),
    })
    return { key: id + mode, moving: style(layers.actor || layers.still), quiet: style(layers.still) }
  }),
)
function Feature() {
  const { feature, setFeature, choose, phone, star, stars, featureMode: dir, setFeatureMode, still } = useStudio()
  const id = features[feature]
  const light = dir === 'light'
  const shift = (n) => setFeature((i) => (i + n + features.length) % features.length)
  const origin = useRef(null)
  const enter = () => choose(id, dir)
  return (
    <section
      className={'feature ' + dir}
      aria-label="Featured themes"
      onTouchStart={(e) => {
        origin.current = e.touches.length === 1 ? e.touches[0] : null
      }}
      onTouchCancel={() => (origin.current = null)}
      onTouchEnd={(e) => {
        const start = origin.current
        origin.current = null
        if (!start || e.touches.length) return
        const dx = e.changedTouches[0].clientX - start.clientX
        const dy = e.changedTouches[0].clientY - start.clientY
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) shift(dx < 0 ? 1 : -1)
      }}
    >
      {panoramas.map(({ key, moving, quiet }) => {
        const active = key === id + dir
        return <div key={key} className="panorama" style={active && !still ? moving : quiet} data-active={active} />
      })}
      <div className="story">
        <div className="eyebrow">
          <i />
          Featured theme
        </div>
        <div className="storyStack" aria-live="polite" aria-atomic="true">
          {features.map((item) => (
            <div className="intro" key={item} aria-hidden={item !== id}>
              <h1 data-long={name(item).length > 9 || undefined}>{name(item)}</h1>
              <p>{byId.get(item).about}</p>
            </div>
          ))}
        </div>
        <div className="row">
          <Button className="enter" data-gallery-item="featured" onClick={enter}>
            Open theme <ArrowRight size={17} />
          </Button>
          <Button
            icon={Heart}
            label="Save featured theme"
            aria-pressed={stars.includes(id)}
            onClick={() => star(id)}
          />
          <Button
            icon={light ? Moon : Sun}
            label="Change featured appearance"
            onClick={() => setFeatureMode(light ? 'dark' : 'light')}
          />
        </div>
      </div>
      {!phone && (
        <button
          className="featureDemo"
          data-gallery-item="demo"
          aria-label="Open featured preview"
          onClick={enter}
        >
          <PreviewFrame transitionKey={id + dir} theme={getTheme(id)} view="draft" mode={dir} phone={false} />
        </button>
      )}
      <div className="slideControls">
        <Button icon={ChevronLeft} label="Previous feature" onClick={() => shift(-1)} />
        <SlideIndicator count={features.length} initial={feature + 1} onChange={(v) => setFeature(v - 1)} />
        <Button icon={ChevronRight} label="Next feature" onClick={() => shift(1)} />
      </div>
    </section>
  )
}
const GalleryCard = memo(function GalleryCard({ t, like, mode, actions }) {
  return (
    <article className="galleryCard">
      <button
        className="enterCard"
        data-gallery-item={t.id}
        onClick={() => actions.current.choose(t.id, mode)}
        aria-label={'Open ' + name(t.id)}
        aria-describedby={'family-' + t.id}
      >
        <div className="shot" style={{ backgroundColor: palettes.get(t.id)[mode || t.appearance][0] }}>
          <img
            key={mode}
            alt=""
            loading="lazy"
            decoding="async"
            src={thumbnail(t.id, mode)}
            onLoad={(event) => event.currentTarget.classList.add('ready')}
          />
          <em>
            <ArrowUpRight size={17} />
          </em>
        </div>
        <div className="caption">
          <div>
            <strong>{name(t.id)}</strong>
          </div>
          <Dots colors={palettes.get(t.id)[mode || palettes.get(t.id).appearance]} />
        </div>
      </button>
      <small className="cardFamily" id={'family-' + t.id}>
        {t.group}
      </small>
      <Button
        className="love"
        label={'Favourite ' + name(t.id)}
        icon={Heart}
        aria-pressed={like}
        onClick={() => actions.current.star(t.id)}
      />
    </article>
  )
})
function Projects() {
  const { drafts, start, open } = useStudio()
  return (
    <>
      <div className="sectionTitle">
        <h1>Projects</h1>
        <span>{drafts.length}</span>
      </div>
      <p>Saved on this device. Open a project to resume editing.</p>
      <div className="projectWall">
        <button className="newCard" onClick={() => open('start')}>
          <Plus size={23} />
          New project
        </button>
        {drafts.map((d) => (
          <section key={d.id} className="project">
            <button data-gallery-item={d.id} onClick={() => start(d.state, d.id, d.depth === 'advanced')}>
              <Dots colors={d.colors} />
              <strong>{d.title}</strong>
              <small>
                {name(d.state.id)} · {new Date(d.time || Date.now()).toLocaleDateString()}
              </small>
            </button>
            <Button label={'Delete ' + d.title} icon={Trash2} onClick={() => open('delete', d)} />
          </section>
        ))}
      </div>
    </>
  )
}
export function Gallery() {
  const {
    query,
    setQuery,
    family,
    setFamily,
    filter,
    setFilter,
    clear,
    cancel,
    stars,
    star,
    choose,
    open,
    home,
    showHome,
    scroll,
    galleryFocus,
    phone,
    cardMode,
    setCardMode,
    importRef,
  } = useStudio()
  const target = useRef()
  const { shownThemes: visible, limit, more } = useStudio()
  const actions = useRef({ choose, star })
  useLayoutEffect(() => {
    actions.current = { choose, star }
  }, [choose, star])

  useLayoutEffect(() => {
    target.current.scrollTop = scroll.current
    const key = galleryFocus.current
    if (key)
      target.current
        .querySelector('[data-gallery-item="' + CSS.escape(key) + '"]')
        ?.focus({ preventScroll: true })
    galleryFocus.current = ''
  }, [])
  useEffect(() => {
    const root = target.current
    const update = () => {
      scroll.current = root.scrollTop
      if (root.scrollHeight - root.scrollTop - root.clientHeight < 600 && limit < visible.length)
        more((n) => Math.min(n + 36, visible.length))
    }
    root.addEventListener('scroll', update)
    return () => root.removeEventListener('scroll', update)
  }, [limit, visible.length, more, scroll])
  const mode = cardMode === 'Default' ? undefined : cardMode.toLowerCase()
  function go(tab) {
    clear()
    showHome(tab)
    target.current.scrollTop = 0
    more(40)
  }
  return (
    <div
      className="galleryPage"
      ref={target}
      onClickCapture={(event) => {
        cancel()
        galleryFocus.current = event.target.closest('[data-gallery-item]')?.dataset.galleryItem || ''
      }}
    >
      <div className="mast">
        <div className="frame row">
          <button className="wordmark" onClick={() => go('Explore')}>
            <img src="swatches.svg" alt="" />
            <b>
              T3 <span>Theme </span>Studio
            </b>
          </button>
          <Tabs title="Home" variant="line" items={['Explore', 'Saved', 'Projects']} value={home} set={go} />
          <div className="grow" />
          <Button label="Studio settings" icon={Settings2} onClick={() => open('settings')} />
          <Button
            className="import"
            icon={Upload}
            label="Import project"
            onClick={() => importRef.current.click()}
          >
            {phone ? null : 'Import'}
          </Button>
          <Button solid icon={Plus} onClick={() => open('start')}>
            {phone ? 'New' : 'New theme'}
          </Button>
        </div>
      </div>
      <div className="frame homeBody">
        {home === 'Explore' && <Feature />}
        {home === 'Projects' ? (
          <Projects />
        ) : (
          <>
            <div
              className="sectionTitle"
              onFocusCapture={(event) => {
                if (!event.target.matches('input')) return
                const root = target.current
                const title = event.currentTarget.getBoundingClientRect()
                const mast = root.querySelector('.mast').getBoundingClientRect()
                if (title.top < mast.bottom || root.clientHeight - title.bottom < 240) {
                  root.scrollTo({
                    top: root.scrollTop + title.top - mast.bottom - 12,
                    behavior: document.documentElement.classList.contains('still') ? 'instant' : 'smooth',
                  })
                }
              }}
            >
              <h1>{home === 'Saved' ? 'Saved themes' : 'Browse themes'}</h1>
              <span>{visible.length}</span>
              <div className="grow" />
              <Filter
                title="Search themes"
                value={query}
                set={setQuery}
                enter={() => visible.length && choose(visible[0].id, mode)}
              />
            </div>
            <div className="organize">
              <Tabs
                title="Collection"
                items={['All', 'New', 'Code', 'Art']}
                value={filter}
                variant="pills"
                set={setFilter}
              />
              <div className="grow" />
              <Menu label="Family" options={families} value={family} onChange={setFamily} />
              <Menu
                label="Appearance"
                options={['Default', 'Dark', 'Light']}
                value={cardMode}
                onChange={setCardMode}
              />
            </div>
            {visible.length ? (
              <div className="wall">
                {visible.slice(0, limit).map((t) => (
                  <GalleryCard key={t.id} t={t} mode={mode} like={stars.includes(t.id)} actions={actions} />
                ))}
              </div>
            ) : (
              <div className="empty">
                <Heart size={28} />
                <h2>
                  {home === 'Saved' && !stars.length
                    ? 'Your favourite themes will appear here'
                    : 'No matching themes'}
                </h2>
                <Button onClick={() => go('Explore')} icon={RotateCcw}>
                  Explore all themes
                </Button>
              </div>
            )}
            {limit < visible.length && (
              <Button className="load" onClick={() => more(limit + 40)}>
                Load more
              </Button>
            )}
          </>
        )}
        <footer>
          <BuiltWithSomnus />
          <a href="https://github.com/mako-code/t3code-themes" target="_blank" rel="noopener noreferrer">
            GitHub ↗
          </a>
        </footer>
      </div>
    </div>
  )
}
