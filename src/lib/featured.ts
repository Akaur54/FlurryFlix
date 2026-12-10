import { breedProfiles } from './catalog'

/** v1 breed cards, mapped to Dog CEO API paths. */
const PATHS: Record<string, string> = {
  Labrador: 'labrador',
  'German Shepherd': 'german/shepherd',
  Pomeranian: 'pomeranian',
  'Cocker Spaniel': 'spaniel/cocker',
  Pug: 'pug',
  Bulldog: 'bulldog/english',
  'Shih Tzu': 'shihtzu',
  'Siberian Husky': 'husky',
  Rottweiler: 'rottweiler',
  'Indian Spitz': 'spitz/indian',
}

export const featuredBreeds = breedProfiles.map((b) => ({ ...b, about: b.about.replace(/\.+$/, ''), path: PATHS[b.name] ?? b.name.toLowerCase().replace(/\s+/g, '') }))
