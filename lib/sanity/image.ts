import { createImageUrlBuilder } from '@sanity/image-url'
import { client } from './client'

// Definir el tipo manualmente
type ImageSource = {
  _type?: string
  asset?: {
    _ref: string
    _type: string
  }
}

const builder = createImageUrlBuilder(client)

export function urlFor(source: ImageSource) {
  return builder.image(source)
}
 