import { effectCSS } from '../customize.mjs'
const motionOK = () => !document.documentElement.classList.contains('still')
export const sampleArt = (e) => {
  const { slot } = e
  const content = {
    field: '',
    weather: '',
    title: '<h1>New <span data-draft-project-trigger>thread</span></h1>',
    pop: '<div data-slot="menu-popup">⌘ &nbsp; Commands</div>',
    glass: '<div data-slot="menu-popup">⌘ &nbsp; Commands</div>',
    row: '<div data-sidebar-row>New thread &nbsp; <small>2m</small></div>',
    type: '<div class="chat-markdown"><h2>Aa Bb</h2>Type sample</div>',
    code: '<pre class="chat-markdown-codeblock"><b>const</b> x = <i>42</i></pre>',
    message: '<div data-message-role="user"><div data-user-message-bubble>Make it yours</div></div>',
    reply: '<div class="chat-markdown" data-streaming><p>Working on it</p></div>',
    caret: '<div class="chat-markdown" data-streaming><p>Writing</p></div>',
  }
  content.print = content.message
  const box = `<form data-chat-composer-form><div data-slot="composer-host"><span></span><i>＋</i><button type="submit" tabindex="-1"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 13V3M3 8l5-5 5 5"/></svg></button></div></form>`
  const css = effectCSS(e, { sample: true, motion: motionOK() }).replace(':is(:hover,:focus-visible)', '')
  return `<style>
 :host{--sx-card-bg:#292c40;--sx-accent:#96ceff;--sx-accent-2:#b59af7;--sx-accent-ink:#91ccff;display:block;width:100%;height:100%;font:500 12px/1.35 Inter,system-ui;color:#ecf0ff;pointer-events:none}
 *{box-sizing:border-box}section{display:grid;place-items:center;position:relative;width:100%;height:100%;isolation:isolate;background:radial-gradient(ellipse at 60% 120%,#363858,#171a28 80%);overflow:hidden}
 form{width:76%;margin-top:${slot === 'companion' ? 22 : 0}px}
 [data-slot="composer-host"]{border-radius:11px;background:#282c3e;box-shadow:0 0 0 1px #ffffff40,0 6px 12px #07071166;height:47px;display:flex;align-items:end;justify-content:space-between;padding:6px;position:relative}
 [data-slot="composer-host"] span{position:absolute;height:3px;top:10px;left:8px;width:42%;border-radius:4px;background:#bfc7e9a1}
 button{background:#dce1ff;color:#181928;border-radius:20px;display:grid;place-items:center;width:18px;height:18px;padding:2px;border:0}svg{width:13px}i{color:#d7e3ff;font-style:normal}
 [data-user-message-bubble],[data-slot="menu-popup"],[data-sidebar-row],pre{margin:0;padding:10px;background:#313449;border-radius:8px}pre{font:11px Mono,monospace}b{color:#bfa6ff}h1{font-size:16px}h2{font-size:23px;margin:0}h1 span{color:#96ceff}
 ${css}
 </style><section data-workspace-area="conversation">${content[slot] ?? box}</section>`
}
