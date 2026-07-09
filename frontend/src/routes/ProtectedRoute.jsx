import { Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectIsAuthenticated, selectUserRole } from '@features/auth/authSlice'

/**
 * ProtectedRoute — redirects to login if not authenticated
 */
export const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  return children
}

/**
 * RoleGuard — redirects if user doesn't have required role
 */
export const RoleGuard = ({ children, allowedRoles }) => {
  const role = useSelector(selectUserRole)
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (!allowedRoles.includes(role)) {
    // Redirect to appropriate home based on role
    if (['admin', 'manager'].includes(role)) return <Navigate to="/admin" replace />
    if (role === 'staff') return <Navigate to="/staff" replace />
    return <Navigate to="/" replace />
  }

  return children
}

/**
 * PublicRoute — redirects to dashboard if already authenticated
 */
export const PublicRoute = ({ children }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const role = useSelector(selectUserRole)

  if (isAuthenticated) {
    if (['admin', 'manager'].includes(role)) return <Navigate to="/admin" replace />
    if (role === 'staff') return <Navigate to="/staff" replace />
    return <Navigate to="/dashboard" replace />
  }
  return children
}
