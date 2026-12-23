import { images } from '@/data/images'
import { useBusinessIdentity } from '@/hooks/useBusiness'
import { useWeek } from '@/hooks/useWeek'
import { mapsHref, telHref } from '@/lib/links'
import { formatDateKey } from '@/lib/time'

/** Hours, closures, address, phone and email, all from the dashboard. */
export function Location() {
  const { loading, known, days, closures } = useWeek()
  const { address, phone, email } = useBusinessIdentity()
  const photo = images.place
  return (
    <section id="location" aria-labelledby="location-title" className="scroll-mt-16">
      <div className="wrap grid grid-cols-1 gap-12 py-16 md:grid-cols-12 md:gap-x-6 md:py-24 lg:py-32">
        <div className="beside-line relative z-[2] md:col-span-6">
          <h2 id="location-title" className="title">
            Hours and location
          </h2>
          {loading ? (
            <div className="mt-8 space-y-2" aria-hidden="true">
              {Array.from({ length: 7 }, (_, i) => (
                <div key={i} className="skeleton h-10 rounded-[8px]" />
              ))}
            </div>
          ) : !known ? (
            <p className="mt-8 text-ink-muted">Opening hours will be published soon.</p>
          ) : (
            <table className="mt-8 w-full text-left lg:mt-10">
              <caption className="sr-only">Opening hours, Monday to Sunday, in the business’s local time</caption>
              <tbody>
                {days.map((d) => (
                  <tr key={d.dow} className="border-b border-line">
                    <th scope="row" className={`py-3 ${d.isToday ? 'font-bold' : 'font-normal'}`}>
                      <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
                        {d.name}
                        {d.isToday && <span className="tab-today">Today</span>}
                      </span>
                    </th>
                    <td className={`tnum whitespace-nowrap py-3 text-right ${d.isToday ? 'font-bold' : ''} ${d.open ? '' : 'text-ink-muted'}`}>
                      {d.open ? `${d.opens} – ${d.closes}` : 'Closed'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!loading && closures.length > 0 && (
            <div className="mt-6">
              <h3 className="text-[19px]">Closed on</h3>
              <ul className="mt-1">
                {closures.map((b) => (
                  <li key={b.id} className="flex flex-wrap gap-x-3 py-1">
                    <span className="tnum">{formatDateKey(b.blocked_date, 'short')}</span>
                    {b.reason && <span className="text-ink-muted">{b.reason}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {!loading && (address || phone || email) && (
            <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-5 lg:mt-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
              {address && (
                <div>
                  <p className="text-balance break-words font-display text-[22px] font-bold leading-[1.25]">{address}</p>
                  <a href={mapsHref(address)} target="_blank" rel="noreferrer" className="link inline-flex min-h-[44px] items-center">
                    Get directions<span className="sr-only"> (opens Google Maps in a new tab)</span>
                  </a>
                </div>
              )}
              <div>
                {phone && (
                  <a
                    href={telHref(phone)}
                    className="tnum -mt-2 flex min-h-[44px] w-fit items-center font-display text-[22px] font-bold hover:underline hover:underline-offset-4"
                    aria-label={`Call ${phone}`}
                  >
                    {phone}
                  </a>
                )}
                {email && (
                  <a href={`mailto:${email}`} className="link inline-flex min-h-[44px] items-center break-all">
                    {email}
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
        <div className="beside-line relative z-[2] md:col-span-5 md:col-start-8 md:self-start">
          <div className="relative">
            <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" className="photo" />
            <span data-leash="photo" className="leash-point" style={{ left: `${photo.leash.x * 100}%`, top: `${photo.leash.y * 100}%` }} />
          </div>
        </div>
      </div>
    </section>
  )
}
