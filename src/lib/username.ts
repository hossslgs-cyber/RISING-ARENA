const ADJECTIVES = [
  'Swift', 'Dark', 'Iron', 'Shadow', 'Blaze', 'Storm', 'Silent', 'Golden', 'Wild', 'Frost',
]
const NOUNS = [
  'Blade', 'Wolf', 'Hawk', 'Fang', 'Shield', 'Arrow', 'Hammer', 'Spirit', 'Knight', 'Ranger',
]

export function generateUsername(): string {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)]
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)]
  const num = Math.floor(Math.random() * 9000) + 1000
  return `${adj}${noun}#${num}`
}

export function generateGuestId(): string {
  return `guest-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}
