import sharp from 'sharp';

const MAX_SIDE = 2000;

/** Normaliza una imagen subida: la gira según EXIF, la limita a 2000 px y la guarda en WebP. */
export async function processImage(input: Buffer) {
  const image = sharp(input, { failOn: 'error' }).rotate();
  const meta = await image.metadata();
  if (!meta.format || !['jpeg', 'png', 'webp', 'gif', 'avif', 'tiff'].includes(meta.format)) {
    throw new Error('Formato de imagen no admitido');
  }
  const { data, info } = await image
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height, mime: 'image/webp' };
}
