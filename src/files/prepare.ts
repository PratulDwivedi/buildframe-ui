// Getting a picture ready to upload, in the browser.

export const PHOTO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024; // the public bucket's own limit
const SHRINK_ABOVE_BYTES = 1024 * 1024;
const MAX_EDGE = 2000;

/**
 * A phone photo is often 4000 px and several MB: anything large is redrawn at most MAX_EDGE px wide and saved as WebP.
 * With `redraw` every picture is drawn again, which leaves out what the camera wrote into the file (such as the place),
 * and a picture that cannot be redrawn is refused instead of being sent as it is.
 */
export async function prepareImage(file: File, { redraw = false }: { redraw?: boolean } = {}): Promise<{ blob: Blob; type: string; ext: string }> {
  const plain = { blob: file as Blob, type: file.type, ext: file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1]! };
  try {
    const bitmap = await createImageBitmap(file);
    const edge = Math.max(bitmap.width, bitmap.height);
    if (!redraw && edge <= MAX_EDGE && file.size <= SHRINK_ABOVE_BYTES) return plain;
    const scale = Math.min(1, MAX_EDGE / edge);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const draw = canvas.getContext('2d')!;
    draw.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const as = (type: string) => new Promise<Blob | null>((ok) => canvas.toBlob(ok, type, 0.86));
    let blob = await as('image/webp');
    // An iPhone cannot write WebP and hands back a PNG, which for a photo can pass the size limit: write a JPEG then.
    if (redraw && blob?.type !== 'image/webp') {
      // JPEG has no see-through parts: put white behind the picture, or they turn black.
      draw.globalCompositeOperation = 'destination-over';
      draw.fillStyle = 'white';
      draw.fillRect(0, 0, canvas.width, canvas.height);
      blob = await as('image/jpeg');
    }
    if (blob && (redraw || blob.size < file.size)) {
      // Named for what the browser really wrote.
      const type = blob.type || 'image/webp';
      return { blob, type, ext: type === 'image/jpeg' ? 'jpg' : type === 'image/png' ? 'png' : 'webp' };
    }
  } catch {
    if (!redraw) return plain;
  }
  if (redraw) throw new Error('That picture could not be read. Try another one.');
  return plain;
}
