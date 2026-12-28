const paths = {
  arrow: 'M4 10h12M11 5l5 5-5 5',
  bell: 'M5 14V9a5 5 0 0 1 10 0v5l1.5 1.5h-13zM8.5 17.5h3',
  book: 'M10 5.5C8 4 5.5 3.7 3 4v11.5c2.500-.3 5 0 7 1.500 2-1.500 4.500-1.800 7-1.500V4c-2.500-.3-5 0-7 1.500zM10 5.500V17',
  chart: 'M3.500 3.500h13v13h-13zM7 13v-3M10 13V7M13 13v-4',
  check: 'M4 10.500l4 4 8-9',
  chevron: 'M5 8l5 5 5-5',
  close: 'M5 5l10 10M15 5L5 15',
  double: 'M4 10l6-6 6 6M4 16l6-6 6 6',
  file: 'M5 3h6l4 4v10H5zM11 3v4h4',
  folder: 'M3 5h5l2 2h7v9H3z',
  link: 'M8.500 11.500l3-3M9 6l1.500-1.500a3.200 3.200 0 0 1 4.500 4.500L13.500 10.500M11 14l-1.500 1.500A3.200 3.200 0 0 1 5 11l1.500-1.500',
  lock: 'M5 9h10v7.500H5zM7 9V6.500a3 3 0 0 1 6 0V9',
  menu: 'M3 6.500h14M3 13.500h14',
  mic: 'M10 3a2.500 2.500 0 0 1 2.500 2.500v4a2.500 2.500 0 0 1-5 0v-4A2.500 2.500 0 0 1 10 3zM5 9.500a5 5 0 0 0 10 0M10 14.500V17',
  people: 'M8 9.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.500 16.500c0-3 2.500-4.500 5.500-4.500s5.500 1.500 5.500 4.500M13 4a3 3 0 0 1 0 5.200M15 12.300c1.500.7 2.500 2 2.500 4.200',
  retry: 'M15.500 6.500A6.500 6.500 0 1 0 16.500 10M16 3v4h-4',
  search: 'M9 14.500a5.500 5.500 0 1 0 0-11 5.500 5.500 0 0 0 0 11zM13 13l4 4',
  spark: 'M10 3l1.700 5.300L17 10l-5.300 1.700L10 17l-1.700-5.300L3 10l5.300-1.700z',
} as const
export type IconName = keyof typeof paths | 'play' | 'pause' | 'stop'

const solid: Record<string, string> = { play: 'M6 4l10 6-10 6z', pause: 'M5 4h3.500v12H5zM11.500 4H15v12h-3.500z', stop: 'M5 5h10v10H5z' }

export function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  const fill = solid[name]
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={fill ?? paths[name as keyof typeof paths]} />
    </svg>
  )
}
