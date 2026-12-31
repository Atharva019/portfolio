export const formats = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export function uploadSpec(type: string, size: number) {
  if (!Object.hasOwn(formats, type) || !Number.isSafeInteger(size) || size <= 0) return null;
  const limit = type.startsWith("video/") ? 50 : 5;
  if (size > limit * 1024 * 1024) return null;
  return { extension: formats[type as keyof typeof formats], type, size };
}
