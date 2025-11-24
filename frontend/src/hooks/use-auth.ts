/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMutation, useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import type { AuthResponse, LoginRequest, RegisterRequest, User } from '@/types/auth'
import { useAuthStore } from '@/stores/auth-store'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'

export function useLogin() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)

  return useMutation({
    mutationFn: async (data: LoginRequest) => {
      const response = await apiClient.post<AuthResponse>('/auth/login', data)
      return response.data
    },
    onSuccess: (data) => {
      setAuth(data.data.user, data.data.token)
      toast.success('Welcome back!')
      navigate('/dashboard')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Login failed')
    },
  })
}

export function useRegister() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)

  return useMutation({
    mutationFn: async (data: RegisterRequest) => {
      const response = await apiClient.post<AuthResponse>('/auth/register', data)
      return response.data
    },
    onSuccess: (data) => {
      setAuth(data.data.user, data.data.token)
      toast.success('Account created successfully!')
      navigate('/dashboard')
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Registration failed'
      const errors = error.response?.data?.errors

      if (errors && Array.isArray(errors)) {
        errors.forEach((err: any) => {
          toast.error(`${err.field}: ${err.message}`)
        })
      } else {
        toast.error(message)
      }
    },
  })
}

export function useProfile() {
  const token = useAuthStore((state) => state.token)
  const setAuth = useAuthStore((state) => state.setAuth)

  const query = useQuery<User>({
    queryKey: ['profile'],
    queryFn: async (): Promise<User> => {
      const response = await apiClient.get<{ status: string; data: { user: User } }>(
        '/auth/profile',
      )
      return response.data.data.user
    },
    enabled: !!token,
  })

  useEffect(() => {
    if (query.data && token) {
      setAuth(query.data, token)
    }
  }, [query.data, token, setAuth])

  return query
}

export function useLogout() {
  const navigate = useNavigate()
  const clearAuth = useAuthStore((state) => state.clearAuth)

  return () => {
    clearAuth()
    toast.success('Logged out successfully')
    navigate('/login')
  }
}