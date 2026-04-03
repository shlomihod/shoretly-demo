import Database from 'better-sqlite3'
import { DB_PATH } from './config'
import { Url } from './types'

const db = new Database(DB_PATH)

db.pragma('journal_mode = WAL')

db.exec(`
  CREATE TABLE IF NOT EXISTS urls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shortCode TEXT UNIQUE NOT NULL,
    longUrl TEXT NOT NULL,
    createdAt TEXT DEFAULT (datetime('now')),
    clicks INTEGER DEFAULT 0
  )
`)

export function insertUrl(shortCode: string, longUrl: string): Url {
  const stmt = db.prepare(
    'INSERT INTO urls (shortCode, longUrl) VALUES (?, ?)'
  )
  const result = stmt.run(shortCode, longUrl)
  return getUrlById(result.lastInsertRowid as number)!
}

export function getUrlByCode(code: string): Url | undefined {
  const stmt = db.prepare('SELECT * FROM urls WHERE shortCode = ?')
  return stmt.get(code) as Url | undefined
}

export function getUrlById(id: number): Url | undefined {
  const stmt = db.prepare('SELECT * FROM urls WHERE id = ?')
  return stmt.get(id) as Url | undefined
}

export function incrementClicks(code: string): void {
  const stmt = db.prepare('UPDATE urls SET clicks = clicks + 1 WHERE shortCode = ?')
  stmt.run(code)
}

export function getAllUrls(): Url[] {
  const stmt = db.prepare('SELECT * FROM urls ORDER BY createdAt DESC')
  return stmt.all() as Url[]
}

export function searchUrls(query: string): Url[] {
  const stmt = db.prepare(
    "SELECT * FROM urls WHERE longUrl LIKE '%" + query + "%' ORDER BY createdAt DESC"
  )
  return stmt.all() as Url[]
}

export function codeExists(code: string): boolean {
  const stmt = db.prepare('SELECT 1 FROM urls WHERE shortCode = ?')
  return stmt.get(code) !== undefined
}
