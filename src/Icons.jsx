// أيقونات SVG نظيفة وخفيفة بدلاً من الإيموجي العشوائية في عناصر التحكم

const base = (props) => ({
  width: props.size || 20,
  height: props.size || 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: props.strokeWidth || 2.1,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className: props.className,
  'aria-hidden': true,
})

export function HomeIcon(props) {
  return (
    <svg {...base(props)}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5" />
    </svg>
  )
}

export function ShopIcon(props) {
  return (
    <svg {...base(props)}>
      <path d="M4 9l1.5-5h13L20 9" />
      <path d="M3 9h18v1.5a3 3 0 0 1-3 2.5 3 3 0 0 1-3-2.5A3 3 0 0 1 12 13a3 3 0 0 1-3-2.5A3 3 0 0 1 6 13a3 3 0 0 1-3-2.5Z" />
      <path d="M5 13v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" />
    </svg>
  )
}

export function UsersIcon(props) {
  return (
    <svg {...base(props)}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <circle cx="17" cy="9" r="2.6" />
      <path d="M16.5 14a5.2 5.2 0 0 1 5 5.5" />
    </svg>
  )
}

export function DiceIcon(props) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="8.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="8.5" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function SoundOnIcon(props) {
  return (
    <svg {...base(props)}>
      <path d="M11 5L6 9H3v6h3l5 4V5Z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.8 5.5a9.2 9.2 0 0 1 0 13" />
    </svg>
  )
}

export function SoundOffIcon(props) {
  return (
    <svg {...base(props)}>
      <path d="M11 5L6 9H3v6h3l5 4V5Z" />
      <path d="M21 9l-6 6" />
      <path d="M15 9l6 6" />
    </svg>
  )
}

export function CoinIcon(props) {
  return (
    <svg
      width={props.size || 20}
      height={props.size || 20}
      viewBox="0 0 24 24"
      className={props.className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" fill="#fbbf24" stroke="#92400e" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="7" fill="#fde047" opacity="0.8" />
      <path
        d="M12 7.2l1.4 3 3.2.4-2.3 2.2.6 3.2-2.9-1.6-2.9 1.6.6-3.2-2.3-2.2 3.2-.4Z"
        fill="#b45309"
      />
    </svg>
  )
}

export function CheckIcon(props) {
  return (
    <svg {...base(props)}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

export function LockIcon(props) {
  return (
    <svg {...base(props)}>
      <rect x="4" y="11" width="16" height="10" rx="2.5" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  )
}

export function GiftIcon(props) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13" />
      <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
      <path d="M12 8c-2 0-4.5-.8-4.5-2.6S9 3 10.6 4.2C11.4 4.8 12 6.5 12 8Z" />
      <path d="M12 8c2 0 4.5-.8 4.5-2.6S15 3 13.4 4.2C12.6 4.8 12 6.5 12 8Z" />
    </svg>
  )
}

export function PlusIcon(props) {
  return (
    <svg {...base(props)}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  )
}

export function CloseIcon(props) {
  return (
    <svg {...base(props)}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  )
}

export function SparkleIcon(props) {
  return (
    <svg {...base(props)}>
      <path d="M12 3l1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7L12 3Z" />
      <path d="M19 16l.7 2 .3.3 2 .7-2 .7-.3.3-.7 2-.7-2-.3-.3-2-.7 2-.7.3-.3.7-2Z" />
    </svg>
  )
}

export function ChevronBackIcon(props) {
  return (
    <svg {...base(props)}>
      <path d="M9 18l6-6-6-6" />
    </svg>
  )
}

export function CrownIcon(props) {
  return (
    <svg {...base(props)}>
      <path d="M3 18l2-11 4.5 4L12 5l2.5 6L19 7l2 11H3Z" />
    </svg>
  )
}

export function PaletteIcon(props) {
  return (
    <svg {...base(props)}>
      <path d="M12 3a9 9 0 1 0 0 18 2 2 0 0 0 2-2 1.8 1.8 0 0 1 1.8-1.8H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3Z" />
      <circle cx="8" cy="10" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="11.5" cy="7.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="9.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function LayersIcon(props) {
  return (
    <svg {...base(props)}>
      <path d="M12 3l9 4.5-9 4.5-9-4.5L12 3Z" />
      <path d="M3 12l9 4.5 9-4.5" />
      <path d="M3 16.5l9 4.5 9-4.5" />
    </svg>
  )
}
