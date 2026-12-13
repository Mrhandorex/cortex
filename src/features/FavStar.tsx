import { createContext, type MouseEvent } from 'react'

// The small star that adds a game to Favourite games (profile). Yellow = favourite.
const T: Record<string, { add: string; del: string; added: string; removed: string }> = {
  EN: { add: 'Add to favourites', del: 'Remove from favourites', added: 'Added to your favourite games', removed: 'Removed from your favourite games' },
  FR: { add: 'Ajouter aux favoris', del: 'Retirer des favoris', added: 'Ajouté à vos jeux favoris', removed: 'Retiré de vos jeux favoris' },
  ES: { add: 'Añadir a favoritos', del: 'Quitar de favoritos', added: 'Añadido a tus juegos favoritos', removed: 'Quitado de tus juegos favoritos' },
  AR: { add: 'أضف إلى المفضلة', del: 'أزل من المفضلة', added: 'أُضيفت اللعبة إلى ألعابك المفضلة', removed: 'أُزيلت اللعبة من ألعابك المفضلة' },
}
// App listens to this and shows the message in its toast
export const FAV_EVENT = 'cortex-fav-toast'

// the open game reads this (the star in its top bar)
export const FavCtx = createContext<{ on: boolean; toggle: () => void; lang: string } | null>(null)

export const flipFav = (favs: string[] | undefined, id: string) => {
  const f = favs ?? []
  return f.includes(id) ? f.filter(x => x !== id) : [...f, id]
}

export function FavStar({ on, onToggle, lang, className }: { on: boolean; onToggle: () => void; lang: string; className?: string }) {
  const t = T[lang.toUpperCase()] ?? T.EN
  return (
    <button type="button" className={'fav-star' + (on ? ' on' : '') + (className ? ' ' + className : '')} aria-pressed={on} aria-label={on ? t.del : t.add} title={on ? t.del : t.add}
      onClick={(e: MouseEvent) => { e.stopPropagation(); onToggle(); window.dispatchEvent(new CustomEvent(FAV_EVENT, { detail: on ? t.removed : t.added })) }}>{on ? '★' : '☆'}</button>
  )
}
