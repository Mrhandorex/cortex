import { useEffect, useRef } from 'react'
import { Avatar, avatarName } from './Avatar'
import { CoinAmount } from './Coin'

export type SheetItem = { kind: 'avatar' | 'frame'; id: string }

const T: Record<string, { add: string; buy: string; cancel: string; on: string }> = {
  EN: { add: 'Add to profile', buy: 'Buy and add to profile', cancel: 'Cancel', on: 'Equipped' },
  FR: { add: 'Ajouter au profil', buy: 'Acheter et ajouter au profil', cancel: 'Annuler', on: 'Équipé' },
  ES: { add: 'Añadir al perfil', buy: 'Comprar y añadir al perfil', cancel: 'Cancelar', on: 'Equipado' },
  AR: { add: 'أضف إلى البروفايل', buy: 'اشترِ وأضف إلى البروفايل', cancel: 'إلغاء', on: 'مُفعّل' },
}

// The phone-style bottom menu shared by the wallet and the store: item preview, "Add to profile" (or buy it first), "Cancel".
export function ItemSheet({ item, lang, on, price, onConfirm, onClose }: {
  item: SheetItem; lang: string; on: boolean; price?: number; onConfirm: () => void; onClose: () => void
}) {
  const t = T[lang] ?? T.EN
  const box = useRef<HTMLDivElement | null>(null), close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    // focus moves into the sheet and goes back to the item that opened it
    const opener = document.activeElement as HTMLElement | null
    box.current?.focus()
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current() }
    window.addEventListener('keydown', esc)
    return () => { window.removeEventListener('keydown', esc); opener?.focus?.() }
  }, [])
  return (
    <div className="cx cx-scrim cx-scrim--bottom app-layer pa-scrim" dir={lang === 'AR' ? 'rtl' : 'ltr'} onClick={onClose}>
      <div ref={box} className="cx-sheet cx-glass app-sheet pa-sheet" role="dialog" aria-modal="true" aria-label={avatarName(item.id, lang)} tabIndex={-1} onClick={e => e.stopPropagation()}>
        <div className="cx-sheet__grab" aria-hidden="true" />
        <div className="pa-sheet__head">
          {item.kind === 'avatar' ? <Avatar size={96} avatar={item.id} /> : <Avatar size={96} frame={item.id} empty />}
          <div className="pa-sheet__txt">
            <h2 className="pa-sheet__name">{avatarName(item.id, lang)}</h2>
            {price !== undefined && <CoinAmount n={price} lang={lang} size={18} />}
          </div>
        </div>
        <div className="pa-sheet__actions">
          {on
            ? <span className="cx-badge cx-badge--solid">{t.on}</span>
            : <button type="button" className="cx-btn cx-btn--primary" data-sheet-confirm onClick={onConfirm}>{price !== undefined ? t.buy : t.add}</button>}
          <button type="button" className="cx-btn cx-btn--secondary" onClick={onClose}>{t.cancel}</button>
        </div>
      </div>
    </div>
  )
}
