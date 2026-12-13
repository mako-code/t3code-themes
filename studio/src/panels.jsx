import { useLayoutEffect, useRef } from 'react'
import { Dialog } from 'radix-ui'
import { ChevronLeft, X } from 'lucide-react'

export function useWindowSize(phone) {
  useLayoutEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    const root = document.documentElement
    let frame
    const sync = () => {
      const touch = phone || matchMedia('(pointer: coarse)').matches
      const typing = touch && Math.abs(viewport.scale - 1) < 0.01 && innerHeight - viewport.height > 100
      const height = typing ? viewport.height + 'px' : '100dvh'
      root.style.setProperty('--viewport', height)
      root.style.setProperty('--viewport-top', typing ? viewport.offsetTop + 'px' : '0px')
      root.classList.toggle('typing', typing)
      root.classList.toggle('short-keyboard', typing && viewport.height < 345)
      root.classList.toggle('compact-keyboard', typing && viewport.height < 235)
    }
    const queue = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(sync)
    }
    sync()
    viewport.addEventListener('resize', queue)
    viewport.addEventListener('scroll', queue)
    window.addEventListener('resize', queue)
    return () => {
      cancelAnimationFrame(frame)
      viewport.removeEventListener('resize', queue)
      viewport.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [phone])
}

// Use the actual scroll boundaries, including changes while a menu is filtered.
export function ScrollArea({ className = 'modalBody', ref, children, ...props }) {
  const local = useRef(null)
  const target = ref || local
  function sync() {
    const node = target.current
    if (!node) return
    node.toggleAttribute('data-above', node.scrollTop > 1)
    node.toggleAttribute('data-below', node.scrollHeight - node.clientHeight > node.scrollTop + 1)
  }
  useLayoutEffect(() => {
    const box = target.current
    const resize = new ResizeObserver(sync)
    resize.observe(box)
    return () => resize.disconnect()
  }, [target])
  useLayoutEffect(sync)
  return (
    <div ref={target} onScroll={sync} className={className} {...props}>
      {children}
    </div>
  )
}

// Keep the contents mounted during the shared backdrop's exit animation.
export function usePanelContent(value) {
  const last = useRef(null)
  useLayoutEffect(() => {
    if (value) last.current = value
  }, [value])
  return value || last.current
}

export function Panel({
  title,
  className = '',
  open = true,
  onOpenChange,
  trigger,
  onBack,
  children,
  returnTo,
}) {
  const panel = useRef(null)
  const anchor = useRef(null)
  const label = useRef(null)
  const lastTitle = useRef(title)
  useLayoutEffect(() => {
    if (lastTitle.current !== title && open && panel.current) focusOnOpen()
    lastTitle.current = title
  }, [title, open])
  function focusOnOpen(e) {
    e?.preventDefault()
    const content = panel.current
    const target = content.querySelector('[data-focus]') || label.current
    target?.focus({ preventScroll: true })
  }
  function focusOnClose(e) {
    e.preventDefault()
    const origin = anchor.current || returnTo
    const top = Array.from(document.querySelectorAll('.scrim[data-state=open]')).at(-1)
    if (!origin?.isConnected || (top && !top.contains(origin)) || origin.matches('input,textarea,body'))
      return
    origin.focus({ preventScroll: true })
  }
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && (
        <Dialog.Trigger asChild ref={anchor}>
          {trigger}
        </Dialog.Trigger>
      )}
      <Dialog.Portal>
        <Dialog.Overlay className="scrim">
          <div className="panelBounds">
            <Dialog.Content
              forceMount
              className={'sn modal ' + className}
              ref={panel}
              onOpenAutoFocus={focusOnOpen}
              onCloseAutoFocus={focusOnClose}
              aria-describedby={undefined}
            >
              <div className="modalHeader">
                {onBack && (
                  <button className="modalIcon" type="button" aria-label="Back" onClick={onBack}>
                    <ChevronLeft size={19} />
                  </button>
                )}
                <Dialog.Title ref={label} tabIndex={-1}>
                  {title}
                </Dialog.Title>
                <Dialog.Close className="modalIcon" aria-label="Close">
                  <X size={18} />
                </Dialog.Close>
              </div>
              {children}
            </Dialog.Content>
          </div>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
