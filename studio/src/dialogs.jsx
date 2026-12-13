import { useEffect, useId, useMemo, useState } from 'react'
import {
  ChevronDown,
  ChevronRight,
  Check,
  Copy,
  Download,
  FileUp,
  Link,
  Plus,
  RotateCcw,
  Save,
  Share2,
  Shuffle,
  Terminal,
} from 'lucide-react'
import { customize, changed, customId, command } from '../customize.mjs'
import { fresh, generate, download, hash, studioUrl } from './model'
import { availableTitle, titleOf } from './projects'
import { Panel, ScrollArea, usePanelContent } from './panels'
import { Button, Tabs, Toggle, useStudio } from './app'

const titles = {
  start: 'Create a theme',
  settings: 'Studio settings',
  save: 'Save a copy',
  export: 'Export & share',
  reset: 'Reset edits?',
  delete: 'Delete project?',
  leave: 'Unsaved changes',
}
function Action({ icon: Icon, label, note, arrow, ...props }) {
  const description = useId()
  return (
    <button
      type="button"
      className="dialogAction"
      aria-describedby={note ? description : undefined}
      {...props}
    >
      <span className="actionIcon">
        <Icon size={18} />
      </span>
      <span>
        {label}
        {note && (
          <small aria-hidden="true" id={description}>
            {note}
          </small>
        )}
      </span>
      {arrow && <ChevronRight className="actionArrow" size={16} />}
    </button>
  )
}
function Start() {
  const { s, start, importRef } = useStudio()
  return (
    <ScrollArea>
      <div className="actionGroup">
        <Action
          icon={Plus}
          label="Start from scratch"
          note="A blank theme with no backdrop."
          arrow
          onClick={() => start({ ...fresh('t3-plain', s.mode), options: { name: 'Untitled theme' } })}
        />
        <Action
          icon={Shuffle}
          label="Surprise me"
          note="Try a random palette and artwork."
          arrow
          onClick={() => start(generate(s.mode))}
        />
        <Action
          icon={FileUp}
          label="Import project or JSON"
          note="Open a .t3studio backup or a theme."
          arrow
          onClick={() => importRef.current.click()}
        />
      </div>
      <p>Projects are saved in this browser.</p>
    </ScrollArea>
  )
}

function Settings() {
  const { themeMode, setThemeMode, calm, setCalm, still, editing, open, phone } = useStudio()
  return (
    <ScrollArea className="modalBody settingsBody">
      <section>
        <h3>Studio appearance</h3>
        <Tabs
          title="Studio appearance"
          items={['Dark', 'Light', 'System']}
          value={themeMode}
          set={setThemeMode}
        />
        <Toggle title="Studio animations" value={!calm} onChange={(v) => setCalm(!v)} />
        {still && !calm && <p>Your device has reduced motion turned on.</p>}
      </section>
      {editing && (
        <div className="actionGroup">
          <Action label="Save a copy" icon={Save} arrow onClick={() => open('save')} />
          <Action label="Reset theme" icon={RotateCcw} arrow onClick={() => open('reset')} />
        </div>
      )}
      <p>
        {phone
          ? editing
            ? 'Drag the handle above the tools to resize the preview.'
            : 'Swipe the featured theme to see the next one.'
          : 'Use the arrow keys to browse and / to search.'}
      </p>
    </ScrollArea>
  )
}

function ThemeName({ title, setTitle, onEnter }) {
  return (
    <label className="themeName">
      <span>Theme name{title.length >= 40 && <small>{title.length} / 48</small>}</span>
      <div className="nameBox" data-name={title}>
        <textarea
          aria-label="Theme name"
          className="sn-field"
          maxLength={48}
          rows={1}
          value={title}
          onChange={(e) => setTitle(e.target.value.replace(/[\n\r]+/g, ' '))}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          placeholder="Enter a name"
          aria-invalid={!title.trim()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault()
              if (onEnter && title.trim()) onEnter()
              else e.currentTarget.blur()
            }
          }}
        />
      </div>
    </label>
  )
}

function SaveCopy() {
  const { s, drafts, saveCopy, open, notify } = useStudio()
  const [title, setTitle] = useState(() => availableTitle(titleOf(s), drafts))
  function save() {
    if (saveCopy({ ...s, options: { ...s.options, name: title.trim() } })) {
      open('')
      notify('Saved a copy in Projects')
    }
  }
  return (
    <>
      <ScrollArea>
        <ThemeName title={title} setTitle={setTitle} onEnter={save} />
        <p>You’ll find the copy in Projects on this device.</p>
      </ScrollArea>
      <div className="modalFooter">
        <Button onClick={() => open('')}>Cancel</Button>
        <Button solid disabled={!title.trim()} onClick={save}>
          Save a copy
        </Button>
      </div>
    </>
  )
}

function shareable(theme, file) {
  if (!navigator.canShare || !navigator.share) return
  try {
    const data = {
      files: [
        new File([JSON.stringify(theme, null, 2) + '\n'], file + '.json', { type: 'application/json' }),
      ],
    }
    return navigator.canShare(data) ? data : undefined
  } catch {
    return undefined
  }
}
function Export() {
  const { s, model, page, tool, notify, copy } = useStudio()
  const [title, setTitle] = useState(s.options.name || model.theme.name)
  const [expanded, expand] = useState(false)
  const [copied, setCopied] = useState(null)
  useEffect(() => {
    if (!copied) return
    const timeout = setTimeout(() => setCopied(null), 2000)
    return () => clearTimeout(timeout)
  }, [copied])
  async function sendToClipboard(source, text) {
    if (await copy(text, false)) setCopied({ source })
  }
  const name = title.trim()
  const options = useMemo(
    () => (!name || name === model.theme.name ? s.options : { ...s.options, name }),
    [s.options, name, model.theme.name],
  )
  const project = { ...s, options }
  const file = customId(s.id, options)
  const theme = useMemo(
    () => (options === s.options ? model.theme : customize(model.base, options)),
    [model, s.options, options],
  )
  const share = useMemo(() => shareable(theme, file), [theme, file])
  const install =
    !s.imported && expanded ? command(s.id, options, { remote: true, parts: s.parts, own: s.own }) : ''
  function exportTheme() {
    const filename = Object.keys(s.parts).length || Object.keys(changed(options)).length ? file : s.id
    download(theme, filename + '.json')
  }
  function backup() {
    download(
      {
        format: 't3studio',
        version: 1,
        depth: tool === 'Advanced' ? 'advanced' : 'simple',
        state: project,
      },
      file + '.t3studio',
    )
  }
  return (
    <>
      <span className="sr-only" role="status">
        {copied && (copied.source === 'link' ? 'Link copied' : 'Command copied')}
      </span>
      <ScrollArea className="modalBody exportBody">
        <div className="exportName">
          <ThemeName title={title} setTitle={setTitle} />
          <p>
            {theme.variants && 'Both modes are in one file. '}In T3 Code, open Settings → Appearance → Add
            theme.
          </p>
        </div>
        <div className="actionGroup">
          {share && (
            <Action
              icon={Share2}
              label="Share theme file"
              disabled={!name}
              onClick={async () => {
                try {
                  await navigator.share(share)
                } catch (e) {
                  if (e.name !== 'AbortError') notify('Sharing failed. Download the JSON file.')
                }
              }}
            />
          )}
          {!s.imported && (
            <Action
              icon={copied?.source === 'link' ? Check : Link}
              label={copied?.source === 'link' ? 'Link copied' : 'Copy Studio link'}
              note={
                s.options.css || s.options.layers?.includes('"Image"')
                  ? 'Links omit custom CSS and local images.'
                  : 'Anyone with the link can edit a copy.'
              }
              disabled={!name}
              onClick={() => sendToClipboard('link', studioUrl + hash(project, page, tool === 'Advanced'))}
            />
          )}
          <Action
            icon={Save}
            label="Back up project"
            disabled={!name}
            note="Includes custom CSS and local images."
            onClick={backup}
          />
        </div>
        {s.imported ? (
          <p>
            This imported theme includes its own design. Share the JSON or project file to keep it intact.
          </p>
        ) : (
          <details
            className="installDetails"
            onToggle={(e) => {
              const details = e.currentTarget
              expand(details.open)
              requestAnimationFrame(() => {
                const body = details.closest('.modalBody')
                if (body) body.scrollTop = details.open ? body.scrollHeight : 0
              })
            }}
          >
            <summary>
              <Terminal size={16} />
              Install from a terminal
              <ChevronDown size={16} />
            </summary>
            {expanded && (
              <>
                <div className="commandBox">
                  <code role="region" aria-label="Install command" tabIndex={0}>
                    {install}
                  </code>
                </div>
                <Button
                  disabled={!name}
                  icon={copied?.source === 'command' ? Check : Copy}
                  onClick={() => sendToClipboard('command', install)}
                >
                  {copied?.source === 'command' ? 'Command copied' : 'Copy command'}
                </Button>
              </>
            )}
          </details>
        )}
      </ScrollArea>
      <div className="modalFooter">
        <Button icon={Download} solid disabled={!name} onClick={exportTheme}>
          Download JSON
        </Button>
      </div>
    </>
  )
}

function Confirm({ dialog }) {
  const { confirmReset, open, remove, discardChanges } = useStudio()
  const { kind, project } = dialog
  const actions = {
    delete: ['Delete project', () => remove(project)],
    reset: ['Reset edits', confirmReset],
    leave: ['Leave without saving', discardChanges],
  }
  const [label, confirm] = actions[kind]
  return (
    <>
      <ScrollArea>
        {kind === 'reset' && (
          <p>
            Your colours, artwork, layers and effects will reset to the original theme. You’ll keep the name.
          </p>
        )}
        {kind === 'delete' && (
          <p>
            Delete <strong>{project.title}</strong> from this browser? You can’t undo this.
          </p>
        )}
        {kind === 'leave' && (
          <p>
            This browser couldn’t save your changes. Stay to export a backup or leave and lose those edits.
          </p>
        )}
      </ScrollArea>
      <div className="modalFooter confirmActions">
        <Button onClick={() => open('')}>{kind === 'leave' ? 'Stay' : 'Cancel'}</Button>
        <Button
          className="dangerAction"
          onClick={() => {
            if (confirm() !== false) open('')
          }}
        >
          {label}
        </Button>
      </div>
    </>
  )
}

export function ManualCopy({ content: current, close }) {
  const content = usePanelContent(current)
  if (!content) return null
  return (
    <Panel
      open={!!current}
      title="Copy manually"
      onOpenChange={(v) => {
        if (!v) close()
      }}
      returnTo={content.anchor}
    >
      <ScrollArea>
        <p>The clipboard is unavailable. Select the text and use your device’s Copy command.</p>
        <textarea
          className="sn-field copyField"
          aria-label="Text to copy"
          rows={content.value.length > 80 ? 5 : 1}
          readOnly
          value={content.value}
          onFocus={(e) => e.currentTarget.select()}
          onClick={(e) => e.currentTarget.select()}
        />
      </ScrollArea>
    </Panel>
  )
}

export function Popups() {
  const { dialog: current, open, status } = useStudio()
  const dialog = usePanelContent(current)
  if (!dialog) return null
  const { kind } = dialog
  const Content = { start: Start, settings: Settings, export: Export, save: SaveCopy }[kind] || Confirm
  return (
    <Panel
      open={!!current}
      title={titles[kind]}
      onBack={dialog.fromSettings ? () => open('settings') : undefined}
      className={'dialog-' + kind}
      returnTo={dialog.anchor}
      onOpenChange={(v) => {
        if (!v) open('')
      }}
    >
      {status && (
        <div className="panelStatus" role="status">
          {status}
        </div>
      )}
      <Content dialog={dialog} />
    </Panel>
  )
}
