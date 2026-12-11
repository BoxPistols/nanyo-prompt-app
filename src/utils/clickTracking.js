// ボタン・リンクなどのクリックを GA4 に「ui_click」イベントとして送る。
// 個々のコンポーネントに手を入れずに済むよう、document で一括して拾う。
// 入力欄の値は送らない（ラベルはボタンの表示名・aria-label・data-track のみ）。

const CLICKABLE =
  'button, a, [role="button"], [role="tab"], [role="menuitem"], [role="option"], ' +
  'input[type="checkbox"], input[type="radio"], summary, [data-track]'

const MAX_LABEL = 60

function labelOf(el) {
  const raw =
    el.getAttribute('data-track') ||
    el.getAttribute('aria-label') ||
    el.getAttribute('data-tip') ||
    el.getAttribute('title') ||
    (el.tagName === 'INPUT' ? el.labels?.[0]?.textContent : el.textContent) ||
    el.id ||
    ''
  return raw.replace(/\s+/g, ' ').trim().slice(0, MAX_LABEL) || '(no label)'
}

function areaOf(el) {
  // どの領域のクリックかを大まかに示す（ヘッダー・モーダルなど）
  const area = el.closest('[data-track-area], header, nav, main, footer, [role="dialog"], aside')
  if (!area) return 'other'
  return (
    area.getAttribute('data-track-area') ||
    (area.getAttribute('role') === 'dialog' ? 'dialog' : area.tagName.toLowerCase())
  )
}

export function initClickTracking() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  if (window.__clickTrackingInitialized) return
  window.__clickTrackingInitialized = true

  document.addEventListener(
    'click',
    (event) => {
      if (typeof window.gtag !== 'function') return
      const target = event.target instanceof Element ? event.target.closest(CLICKABLE) : null
      if (!target) return

      const href = target.tagName === 'A' ? target.getAttribute('href') || '' : ''
      window.gtag('event', 'ui_click', {
        element_label: labelOf(target),
        element_type: target.getAttribute('role') || target.tagName.toLowerCase(),
        element_area: areaOf(target),
        link_url: href.startsWith('http') ? href.slice(0, 100) : undefined,
      })
    },
    { capture: true, passive: true },
  )
}
