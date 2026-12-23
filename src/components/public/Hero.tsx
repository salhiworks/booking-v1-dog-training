import { images } from '@/data/images'
import { scrollThenFocus } from '@/lib/scrollFocus'

/** The headline stands in the open sky; the dog stands in the grass, holding one end of the long line. */
export function Hero() {
  const photo = images.hero
  return (
    <section id="top" aria-labelledby="hero-title" className="hero scroll-mt-24">
      <div className="hero-photo">
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="(min-width: 1024px) 106vw, (min-width: 768px) 150vw, 214vw"
          width={photo.width}
          height={photo.height}
          alt={photo.alt}
          fetchPriority="high"
          className="h-full w-full"
        />
        <span data-leash="dog" className="leash-point" style={{ left: `${photo.leash.x * 100}%`, top: `${photo.leash.y * 100}%` }} />
      </div>
      <div className="wrap relative z-[2]">
        <div className="hero-text">
          <h1 id="hero-title" className="hero-title">
            Dog training, one dog at a time
          </h1>
          <p className="hero-lead">
            Walks, recall, puppy habits and manners at home. Every session is for you, your dog and the people who live with
            them.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-1 lg:mt-7">
            <a
              href="#book"
              onClick={(e) => {
                const book = document.getElementById('book')
                if (!book) return
                e.preventDefault()
                scrollThenFocus(book, document.getElementById('book-title'))
              }}
              className="btn-primary h-[56px] px-7 text-[17px]"
            >
              Book a session
            </a>
            <a href="#services" className="hidden min-h-[44px] items-center font-semibold text-ink underline decoration-ink/40 underline-offset-[5px] hover:decoration-ink lg:inline-flex">
              See sessions and prices
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
