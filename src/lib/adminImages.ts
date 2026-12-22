export type ImageSlotKey =
  | 'portrait'
  | 'blockwork'
  | 'retainingWall'
  | 'reboundHammer'
  | 'aiCourse';

export type ImageOverridesMap = Partial<Record<ImageSlotKey, string>>;

export const IMAGE_SLOT_KEYS: ImageSlotKey[] = [
  'portrait',
  'blockwork',
  'retainingWall',
  'reboundHammer',
  'aiCourse',
];

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_DIMENSION = 1280;
const JPEG_QUALITY = 0.82;

/**
 * Compresses an uploaded JPG/PNG/WebP image client-side via <canvas> so it uploads fast
 * and stays compact for persistent storage.
 */
export function compressImageFile(file: File): Promise<string> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return Promise.reject(new Error('Unsupported file type. Use JPG, PNG, or WebP.'));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
          const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const targetType = file.type === 'image/png' ? 'image/webp' : file.type;
        const dataUrl = canvas.toDataURL(targetType, JPEG_QUALITY);
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/* ============================================================================
 * PRODUCTION BACKEND MODE PLACEHOLDER STUBS
 * Replace the default Express API calls in App.tsx with these helpers when
 * deploying to Firebase Auth + Storage/Firestore (or Supabase) so image changes
 * sync across all regions and CDN nodes.
 * ============================================================================ */

export async function verifyAdminAuth(_email: string, _password: string): Promise<string> {
  throw new Error(
    'Production auth stub: connect Firebase Auth (signInWithEmailAndPassword) or Supabase Auth here.'
  );
}

export async function uploadImageToCloud(_slot: ImageSlotKey, _file: File): Promise<string> {
  throw new Error(
    'Production storage stub: upload file to Firebase Storage / Supabase Storage and return the HTTPS download URL.'
  );
}

export async function saveImageUrls(_overrides: ImageOverridesMap): Promise<void> {
  throw new Error(
    'Production database stub: persist updated slot URLs to Firestore / Supabase table with admin-only security rules.'
  );
}
