import type { TripPhoto } from '../types/myride'

export function tripCover(photos: TripPhoto[]) {
  return photos.find((photo) => photo.dataUrl)?.dataUrl || photos.find((photo) => photo.thumbnailDataUrl)?.thumbnailDataUrl
}
