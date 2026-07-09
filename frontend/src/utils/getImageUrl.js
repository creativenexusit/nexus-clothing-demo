/**
 * Helper to ensure image URLs are correctly formed, especially for local storage.
 * If the URL is relative (e.g. /uploads/...), it prepends the backend server URL.
 * If the URL is absolute (Cloudinary), it returns it as is.
 */
export const getImageUrl = (input) => {
  if (!input) return '';
  
  let url = '';
  if (typeof input === 'string') {
    url = input;
  } else if (typeof input === 'object' && input.url) {
    url = input.url;
  }

  if (!url) return '';
  if (url.startsWith('http')) return url;
  
  const serverUrl = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';
  return `${serverUrl}${url}`;
};
