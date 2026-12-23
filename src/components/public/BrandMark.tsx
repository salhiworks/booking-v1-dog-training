/** The mark: a leash, seen from its hand loop to its open clip. Decorative: the business name beside it is the real label. */
export function BrandMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <g transform="rotate(-45 20 20)">
        <path d="M18 20C13.5 11.8 -1.5 10.5 -1.5 20C-1.5 29.5 13.5 28.2 18 20Z" strokeWidth="4" />
        <path d="M19.5 20H25" strokeWidth="7.5" strokeLinecap="butt" />
        <path d="M27.5 20C27.5 15.5 31 14 34.5 14C38.5 14 41 16.6 41 20C41 23.4 38.5 26 34.5 26" strokeWidth="3.4" />
      </g>
    </svg>
  )
}
