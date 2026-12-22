import {
  BadRequestException,
  PayloadTooLargeException,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import sharp from 'sharp';

const maxSize = 5 * 1024 * 1024;

export const ImageUpload = FileInterceptor('image', {
  limits: { fileSize: maxSize + 1, files: 1, fields: 0 },
});

export async function prepareImage(
  file: Express.Multer.File | undefined,
  size: number,
) {
  if (!file?.buffer.length)
    throw new BadRequestException('Envie o campo image');
  if (file.size > maxSize)
    throw new PayloadTooLargeException('Máximo de 5 MiB');
  const bytes = file.buffer;
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
  const png = bytes[0] === 0x89 && bytes.toString('ascii', 1, 4) === 'PNG';
  const webp = bytes.toString('ascii', 8, 12) === 'WEBP';

  if (!jpeg && !png && !webp) {
    throw new UnsupportedMediaTypeException('Envie JPEG, PNG ou WebP');
  }

  try {
    const image = sharp(bytes, { limitInputPixels: 25000000 });
    const info = await image.metadata();
    if (
      !['jpeg', 'png', 'webp'].includes(info.format) ||
      (info.pages ?? 1) > 1
    ) {
      throw new Error();
    }
    return await image
      .rotate()
      .resize(size, size, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw new BadRequestException('Imagem ilegível, animada ou grande demais');
  }
}
