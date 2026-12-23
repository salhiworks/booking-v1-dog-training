import { Link } from 'react-router-dom'
import { useBusinessIdentity } from '@/hooks/useBusiness'
import { useWeek } from '@/hooks/useWeek'
import { mapsHref, telHref } from '@/lib/links'
import { SITE } from '@/config'
import { BrandMark } from './BrandMark'

/** The end of the walk: name, hours and how to reach the business, on the color of the leash. */
export function Footer() {
  const { groups } = useWeek()
  const { name, phone, email, address } = useBusinessIdentity()
  return (
    <footer className="footer bg-primary text-on-primary">
      <div className="wrap grid grid-cols-1 gap-10 pb-6 pt-14 md:grid-cols-12 md:gap-x-6 lg:pt-20">
        <div className="md:col-span-12 lg:col-span-5">
          <BrandMark className="h-14 w-14" />
          <p className="mt-4 max-w-[14ch] break-words font-display text-[34px] font-bold leading-[1.05] lg:text-[44px]">
            {name || SITE.fallbackName}
          </p>
        </div>
        <div className="md:col-span-6 lg:col-span-4 lg:pt-[72px]">
          {address && (
            <a href={mapsHref(address)} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center text-balance break-words">
              {address}
              <span className="sr-only"> (opens Google Maps in a new tab)</span>
            </a>
          )}
          {phone && (
            <a href={telHref(phone)} className="tnum flex min-h-[44px] w-fit items-center">
              {phone}
            </a>
          )}
          {email && (
            <a href={`mailto:${email}`} className="flex min-h-[44px] w-fit items-center break-all">
              {email}
            </a>
          )}
        </div>
        {groups.length > 0 && (
          <ul className="space-y-1.5 md:col-span-6 md:pt-2 lg:col-span-3 lg:pt-20">
            {groups.map((g) => (
              <li key={g.label}>
                <span className="block font-bold">{g.label}</span>
                <span className="tnum">{g.hours}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap items-center justify-between gap-x-6 border-t border-on-primary/30 pt-4 text-[15px] md:col-span-12 lg:mt-6">
          <p>
            © {new Date().getFullYear()} {name || SITE.fallbackName}
          </p>
          <Link to="/admin" className="inline-flex min-h-[44px] items-center">
            Owner sign-in
          </Link>
        </div>
      </div>
    </footer>
  )
}
