import { Phone } from 'lucide-react'
import { useBusiness, useBusinessIdentity } from '@/hooks/useBusiness'
import { useBookingIntent } from '@/hooks/useBookingIntent'
import { formatFee } from '@/lib/serviceFacts'
import { telHref } from '@/lib/links'
import { ServiceName } from '@/components/ServiceName'

/**
 * Sessions as wide cards along the leash line (see Leash.tsx). The first card is where a new client starts;
 * the others take turns on the right and the left, and the line runs through the open space beside them.
 */
export function Services() {
  const { setup, services } = useBusiness()
  const { phone } = useBusinessIdentity()
  const { requestBooking } = useBookingIntent()
  const side = (i: number) => (i % 2 ? 'left' : 'right')

  return (
    <section id="services" aria-labelledby="services-title" className="scroll-mt-20">
      <div className="wrap pb-20 pt-16 md:pb-28 md:pt-24 lg:pb-36 lg:pt-28">
        <div className="beside-line relative z-[2] md:max-w-[19rem] lg:max-w-[32rem]">
          <h2 id="services-title" className="title">
            Sessions and prices
          </h2>
          <p className="lead mt-4">
            {services.length === 1
              ? 'Every session is one dog and the people who live with them.'
              : 'New here? Start at the top. After that, choose the session that fits the week you’re having.'}
          </p>
        </div>

        {setup === 'loading' ? (
          <div className="mt-14 space-y-6 md:space-y-9" aria-busy="true">
            <span className="sr-only" role="status">
              Loading the services…
            </span>
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className={`stage ${i === 0 ? 'is-first' : i % 2 ? 'is-right' : ''}`}>
                <div className="skeleton h-[164px] rounded-card" />
              </div>
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="beside-line relative z-[2] mt-10">
            <p>{setup !== 'ready' ? 'The list of services will appear here soon.' : 'No services are open for online booking right now.'}</p>
            {phone && (
              <a href={telHref(phone)} className="btn-secondary mt-4">
                <Phone size={16} aria-hidden="true" /> Call {phone} to book
              </a>
            )}
          </div>
        ) : (
          <ul className="mt-14 space-y-6 md:mt-16 md:space-y-9 lg:mt-20">
            {services.map((s, i) => {
              const fee = formatFee(s.price)
              const first = i === 0
              return (
                <li
                  key={s.id}
                  className={`stage relative z-[2] ${first ? 'is-first' : i % 2 ? 'is-right' : ''}`}
                >
                  {first && services.length > 1 && <p className="stage-tab">Start here</p>}
                  <article className="stage-card" data-leash="card" data-side={first ? 'top' : side(i)}>
                    <div className="min-w-0">
                      <h3 className="stage-name">
                        <ServiceName name={s.name} />
                      </h3>
                      {s.description && <p className="mt-2 max-w-[46ch] text-pretty text-ink-muted">{s.description}</p>}
                      {first && (
                        <p className="mt-3 max-w-[46ch] text-pretty text-[16px] text-ink">
                          {services.length === 1
                            ? 'If your dog has ever bitten, tell us in the notes when you book.'
                            : 'If your dog has ever bitten, begin with this one and tell us in the notes when you book.'}
                        </p>
                      )}
                    </div>
                    <p className="stage-facts tnum">
                      <span className="stage-price">{fee ?? 'Price on request'}</span>
                      <span className="whitespace-nowrap text-ink-muted">{s.duration_minutes} min</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => requestBooking({ serviceId: s.id })}
                      className={`${first ? 'btn-primary' : 'btn-line'} stage-book`}
                      aria-label={`Book ${s.name}`}
                    >
                      Book
                    </button>
                  </article>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
