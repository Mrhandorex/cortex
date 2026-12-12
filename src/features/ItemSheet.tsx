import { useEffect } from 'react'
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
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])
  return (
    <div className="as-scrim" onClick={onClose}>
      <div className="as-box" role="dialog" aria-modal="true" aria-label={avatarName(item.id, lang)} onClick={e => e.stopPropagation()}>
        <div className="as-group">
          <div className="as-head">
            {item.kind === 'avatar' ? <Avatar size={64} avatar={item.id} /> : <Avatar size={64} frame={item.id} empty />}
            <span>{avatarName(item.id, lang)}</span>
            {price !== undefined && <CoinAmount n={price} lang={lang} size={18} />}
          </div>
          {on
            ? <div className="as-item as-on">{t.on}</div>
            : <button className="as-item" autoFocus onClick={onConfirm}>{price !== undefined ? t.buy : t.add}</button>}
        </div>
        <button className="as-group as-item as-cancel" onClick={onClose}>{t.cancel}</button>
      </div>
    </div>
  )
}
