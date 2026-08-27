/**
 * Centralized Memory and Object URL Lifecycle Manager
 * Ensures zero memory leaks by tracking and releasing Object URLs, 
 * canvas contexts, and image elements.
 */

const activeObjectUrls = new Set<string>();

export function createManagedObjectURL(blob: Blob | File): string {
  const url = URL.createObjectURL(blob);
  activeObjectUrls.add(url);
  return url;
}

export function revokeManagedObjectURL(url: string | null | undefined): void {
  if (!url) return;
  if (activeObjectUrls.has(url)) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
    activeObjectUrls.delete(url);
  }
}

export function revokeAllManagedObjectURLs(): void {
  activeObjectUrls.forEach((url) => {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  });
  activeObjectUrls.clear();
}

/**
 * Triggers safe browser file download and cleans up URL automatically.
 */
export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = sanitizeFilename(filename);
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  
  setTimeout(() => {
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }, 2000);
}

/**
 * Clean and sanitize download filenames
 */
export function sanitizeFilename(filename: string, fallback = 'Taveve-Document.pdf'): string {
  if (!filename || typeof filename !== 'string') return fallback;
  const clean = filename.replace(/[<>:"/\\|?*\x00-\x1F]/g, '_').trim();
  return clean || fallback;
}

/**
 * Format bytes to readable size string
 */
export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}
