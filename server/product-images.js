'use strict';

const path = require('node:path');
const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const sharp = require('sharp');
const { imageBucket } = require('./db');

const maxImageBytes = 8 * 1024 * 1024;

async function compressProductImage(input) {
  if (input.length > maxImageBytes) {
    throw Object.assign(new Error('Images must be 8 MB or smaller.'), { status: 413 });
  }
  try {
    const image = sharp(input, { animated: true, limitInputPixels: 32_000_000 });
    const { format } = await image.metadata();
    if (!['jpeg', 'png', 'webp', 'gif'].includes(format)) throw new Error('Unsupported format');
    return await image.autoOrient()
      .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82, effort: 4 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    throw Object.assign(new Error('Upload a valid JPEG, PNG, WebP or GIF within the 32 megapixel limit.'), { status: 422 });
  }
}

async function saveProductImage(input, filename, metadata = {}) {
  const { data, info } = await compressProductImage(input);
  const name = path.parse(path.basename(filename)).name || 'product';
  const stream = imageBucket().openUploadStream(`${name}.webp`, {
    metadata: {
      ...metadata, contentType: 'image/webp', originalBytes: input.length,
      width: info.width, height: info.pageHeight || info.height,
    },
  });
  await pipeline(Readable.from([data]), stream);
  return { id: stream.id, url: `/api/images/${stream.id}`, bytes: data.length };
}

module.exports = { compressProductImage, maxImageBytes, saveProductImage };
