const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
]);

const MAX_RAW_FILE_BYTES = 12 * 1024 * 1024;
const DEFAULT_MAX_WIDTH = 800;
const DEFAULT_QUALITY = 0.75;

export async function compressImageUpload(
  file: File,
  maxWidth = DEFAULT_MAX_WIDTH,
  quality = DEFAULT_QUALITY,
): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Only PNG, JPEG, and WebP images are permitted.');
  }

  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('Image file must be under 12 MB before compression.');
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.decoding = 'async';
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('Failed to decode the selected image.'));
      element.src = objectUrl;
    });

    const sourceWidth = img.naturalWidth || img.width;
    const sourceHeight = img.naturalHeight || img.height;

    if (!sourceWidth || !sourceHeight) {
      throw new Error('Selected image has invalid dimensions.');
    }

    const scale = sourceWidth > maxWidth ? maxWidth / sourceWidth : 1;
    const targetWidth = Math.max(1, Math.round(sourceWidth * scale));
    const targetHeight = Math.max(1, Math.round(sourceHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas compression context is unavailable.');
    }

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const webpUrl = canvas.toDataURL('image/webp', quality);
    if (webpUrl.startsWith('data:image/webp;base64,')) {
      return webpUrl;
    }

    const jpegUrl = canvas.toDataURL('image/jpeg', quality);
    if (!jpegUrl.startsWith('data:image/jpeg;base64,')) {
      throw new Error('Compressed image encoding failed.');
    }

    return jpegUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
