import type { FaceSpec } from '../content/sample'

const INK = '#1c1512'

/** Small portrait used wherever a person is mentioned. */
export function Face({ face, size = 32 }: { face: FaceSpec; size?: number }) {
  const { bg, skin, hair, shirt, style, glasses, beard } = face
  return (
    <svg className="face" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" fill={bg} />
      {style === 'long' && <path d="M10 18c0-8 4.500-12 10-12s10 4 10 12v12H10z" fill={hair} />}
      {style === 'bun' && <circle cx="20" cy="6.500" r="4.500" fill={hair} />}
      <path d="M5 42c0-8 6-12 15-12s15 4 15 12z" fill={shirt} />
      <path d="M16.500 25h7v6.500a3.500 3.500 0 0 1-7 0z" fill={skin} />
      <ellipse cx="20" cy="19" rx="7.500" ry="9" fill={skin} />
      {beard && <path d="M12.400 17.500c-.2 7.500 3 12 7.600 12s7.800-4.500 7.600-12c-.5 3.500-1.600 5.300-3.600 5.300-1.500-.9-2.700-1-4-.2-1.300-.8-2.500-.7-4 .2-2 0-3.100-1.800-3.600-5.300z" fill={hair} />}
      {style === 'cap'
        ? <path d="M11.500 15c0-6 4-8.500 9-8.500 5.500 0 8.500 3 8.500 7 1.500.3 2.500 1 2.500 2-5-1.300-14-1.500-20-.5z" fill={INK} />
        : <path d="M12 19c-.8-7 2.500-11 8-11s8.800 4 8 11c-1-4-2.500-6-5-6.500-3 1.200-7.500 1.200-9 1.500-1 1-1.600 2.800-2 5z" fill={hair} />}
      <circle cx="17" cy="19.500" r="1" fill={INK} /><circle cx="23" cy="19.500" r="1" fill={INK} />
      {glasses && <g fill="none" stroke={INK} strokeWidth="1"><circle cx="17" cy="19.500" r="2.800" /><circle cx="23" cy="19.500" r="2.800" /></g>}
      <path d="M17.800 24.800c1.300 1 3.100 1 4.400 0" fill="none" stroke={beard ? '#b5564a' : INK} strokeWidth="1" strokeLinecap="round" />
    </svg>
  )
}
