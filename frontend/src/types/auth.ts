export interface User {
  id: number
  email: string
  name: string
  createdAt: string
  updatedAt: string
}

export interface AuthResponse {
  status: string
  data: {
    user: User
    token: string
  }
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  name: string
}