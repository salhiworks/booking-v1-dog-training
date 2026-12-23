import { images } from '@/data/images'

/** What to bring to a session. Plain, honest, easy for the owner to edit here: one word, one sentence. */
const BRING = [
  { word: 'Collar', body: 'A flat collar or a harness, with the leash you use every day.' },
  { word: 'Treats', body: 'Small, soft ones your dog already likes. Bring more than you think you need.' },
  { word: 'Water', body: 'And a bowl to drink from. Listening is thirsty work.' },
  { word: 'Records', body: 'Vaccination records, if your dog is new here.' },
  { word: 'Everyone', body: 'Everyone at home who walks the dog, so you all use the same words.' },
]

export function BeforeYouCome() {
  const photo = images.bring
  return (
    <section id="before" aria-labelledby="before-title" className="scroll-mt-16 bg-band">
      <div className="wrap grid grid-cols-1 gap-10 py-16 md:grid-cols-12 md:gap-x-6 md:py-24 lg:py-32">
        <div className="beside-line relative z-[2] md:col-span-5 md:self-start">
          {/* On phones the photo is mirrored, so its leash meets the line on the left. */}
          <div className="relative max-md:-scale-x-100">
            <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" className="photo" />
            <span data-leash="photo" className="leash-point" style={{ left: `${photo.leash.x * 100}%`, top: `${photo.leash.y * 100}%` }} />
          </div>
        </div>
        <div className="beside-line relative z-[2] md:col-span-6 md:col-start-7 lg:col-start-7">
          <h2 id="before-title" className="title">
            What to bring
          </h2>
          <dl className="mt-8 lg:mt-12">
            {BRING.map((b) => (
              <div key={b.word} className="bring-row">
                <dt className="bring-word">{b.word}</dt>
                <dd className="max-w-[36ch] text-pretty">{b.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
