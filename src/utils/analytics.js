// GA4 へイベントを送る小さな窓口。gtag が無い環境（開発・テスト・広告ブロッカー）では何もしない。

export function track(eventName, params = {}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return
  window.gtag('event', eventName, params)
}

// プロンプトを識別する情報。利用者が自分で作ったプロンプトは
// タイトルに個人的な内容が入りうるため、タイトルを送らない。
export function promptParams(item) {
  if (!item) return {}
  if (item.isUser) {
    return { prompt_id: 'user', prompt_title: '(自作プロンプト)', prompt_category: item.c1 || '' }
  }
  return {
    prompt_id: String(item.id),
    prompt_title: String(item.title || '').slice(0, 100),
    prompt_category: item.c1 || '',
  }
}
