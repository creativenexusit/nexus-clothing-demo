import { format } from 'date-fns'

export const formatDate = (dateString, formatStr = 'PPP') => {
  if (!dateString) return ''
  try {
    return format(new Date(dateString), formatStr)
  } catch (error) {
    return dateString
  }
}
