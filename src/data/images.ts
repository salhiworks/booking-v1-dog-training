import { asset } from '@/lib/asset'

/**
 * Every photo on the site, in one place. Replace a file in public/images to change it everywhere.
 * All photos: Unsplash License (free for commercial use). Credits: README.md → "Photography".
 */
export interface SiteImage {
  src: string
  srcSet?: string
  alt: string
  width: number
  height: number
  /**
   * Where the leash line meets the photo, as fractions of its width and height.
   * If you replace a photo, move these to the dog’s neck (hero) or to the point where
   * the real leash leaves the picture (the other two).
   */
  leash: { x: number; y: number }
}

export const images = {
  /** The dog stands in the lower right; the plain sky above it holds the headline. */
  hero: {
    src: asset('/images/hero-1800.webp'),
    srcSet: `${asset('/images/hero-1000.webp')} 1000w, ${asset('/images/hero-1800.webp')} 1800w`,
    alt: 'A black and white border collie standing on a grassy field under a wide blue sky',
    width: 1800,
    height: 1872,
    leash: { x: 0.712, y: 0.7 },
  },
  bring: {
    src: asset('/images/puppy.webp'),
    alt: 'A golden retriever puppy in a blue harness walking across the grass on a leash',
    width: 1000,
    height: 1230,
    leash: { x: 1, y: 0.17 },
  },
  place: {
    src: asset('/images/silver.webp'),
    alt: 'A young silver-brown dog on a blue leash, standing on park grass and looking back',
    width: 1000,
    height: 1185,
    leash: { x: 0, y: 0.562 },
  },
} satisfies Record<string, SiteImage>
