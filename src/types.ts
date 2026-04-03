export interface Url {
  id: number
  shortCode: string
  longUrl: string
  createdAt: string
  clicks: number
}

export interface CreateUrlInput {
  longUrl: string
  customCode?: string
}

export interface ErrorResponse {
  error: {
    code: string
    message: string
  }
}
