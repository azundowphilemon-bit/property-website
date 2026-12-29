/**
 * Centralized API URL helper compatible with:
 * - Local development (defaults to http://127.0.0.1:8007)
 * - Vercel Free Tier (set NEXT_PUBLIC_API_URL=https://your-backend-url)
 * - Hostinger Node.js Web App (set NEXT_PUBLIC_API_URL=https://api.yourdomain.com)
 * - Hostinger VPS behind Nginx same-domain proxy (set NEXT_PUBLIC_API_URL="")
 */
const rawApiUrl = process.env.NEXT_PUBLIC_API_URL;

export const API_URL =
  rawApiUrl !== undefined
    ? rawApiUrl.replace(/\/+$/, "")
    : "http://127.0.0.1:8007";

/**
 * Resolves a stored image/document URL (either absolute http(s) or relative /uploads/...).
 */
export function getAssetUrl(path, fallback = "https://picsum.photos/600/400") {
  if (!path) return fallback;
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("data:")) {
    return path;
  }
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_URL}${normalizedPath}`;
}
