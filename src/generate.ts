import { codeExists } from './database'

const CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789'

function randomChar(): string {
  const index = Math.floor(Math.random() * CHARS.length)
  return CHARS[index]
}

export function generateCode(length: number = 7): string {
  let code = ''
  let attempts = 0

  while (attempts < 100) {
    code = ''
    for (let i = 0; i < length; i++) {
      code += randomChar()
    }

    if (!codeExists(code)) {
      return code
    }
    attempts++
  }

  throw new Error('Failed to generate unique code')
}
