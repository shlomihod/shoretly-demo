import { insertUrl } from './database'

const urls = [
  { code: 'govtech', url: 'https://www.tech.gov.sg' },
  { code: 'cybrsec', url: 'https://www.csa.gov.sg' },
  { code: 'singpas', url: 'https://www.singpass.gov.sg' },
]

for (const { code, url } of urls) {
  try {
    insertUrl(code, url)
    console.log(`Created: ${code} -> ${url}`)
  } catch {
    console.log(`Skipped: ${code} (already exists)`)
  }
}

console.log('Seed complete.')
