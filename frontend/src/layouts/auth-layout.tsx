import { Navigate, Outlet } from 'react-router-dom'

export function AuthLayout() {
  const token = localStorage.getItem('token')

  if (token) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8">
        <Outlet />
      </div>
    </div>
  )
}