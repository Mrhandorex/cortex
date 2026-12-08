// Turns any picture the player picks into a small square JPEG (centre crop, 256 px) before it is saved or uploaded.
export async function squarePhoto(file: File, side = 256): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error('not an image')
  if (file.size > 12 * 1024 * 1024) throw new Error('too large')
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((ok, bad) => {
      const i = new Image()
      i.onload = () => ok(i)
      i.onerror = () => bad(new Error('unreadable image'))
      i.src = url
    })
    const s = Math.min(img.naturalWidth, img.naturalHeight)
    const c = document.createElement('canvas')
    c.width = c.height = side
    const g = c.getContext('2d')!
    g.imageSmoothingQuality = 'high'
    g.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, side, side)
    return await new Promise<Blob>((ok, bad) => c.toBlob(b => (b ? ok(b) : bad(new Error('encode failed'))), 'image/jpeg', 0.86))
  } finally {
    URL.revokeObjectURL(url)
  }
}

export const blobToDataUrl = (b: Blob) =>
  new Promise<string>((ok, bad) => {
    const r = new FileReader()
    r.onload = () => ok(r.result as string)
    r.onerror = () => bad(new Error('read failed'))
    r.readAsDataURL(b)
  })
