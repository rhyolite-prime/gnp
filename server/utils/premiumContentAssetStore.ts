import { randomUUID } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import { GRAPHIC_MAIL_MAX_ASSET_BYTES, type GraphicMailContentType } from '../../utils/graphicMailCms.ts';

const ASSET_ROOT = process.env.NUXT_PREMIUM_CONTENT_ASSET_DIR || join(process.cwd(), '.data', 'premium-content-assets');
const MIME_BY_EXTENSION: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};
const SAFE_ASSET_KEY = /^[0-9a-f-]{36}\.(pdf|jpg|jpeg|png|webp)$/i;

function normalizeOriginalName(input: string): string {
  const name = basename(input).replace(/[^a-zA-Z0-9._-]/g, '_').slice(-180);
  return name || 'premium-content-file';
}

function detectMime(data: Buffer): string | null {
  if (data.subarray(0, 5).toString('ascii') === '%PDF-') return 'application/pdf';
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return 'image/jpeg';
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (data.length >= 12 && data.subarray(0, 4).toString('ascii') === 'RIFF' && data.subarray(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
  return null;
}

export interface StoredPremiumContentAsset {
  assetUrl: string;
  assetName: string;
  assetMimeType: string;
  assetSize: number;
  contentType: Exclude<GraphicMailContentType, 'text'>;
}

export async function storePremiumContentAsset(input: {
  filename: string;
  mimeType: string;
  data: Buffer;
}): Promise<StoredPremiumContentAsset> {
  const filename = normalizeOriginalName(input.filename);
  const extension = extname(filename).toLowerCase();
  const expectedMime = MIME_BY_EXTENSION[extension];
  if (!expectedMime) throw new Error('Upload a PDF, JPEG, PNG, or WebP file.');
  if (!input.data.length) throw new Error('The uploaded file is empty.');
  if (input.data.length > GRAPHIC_MAIL_MAX_ASSET_BYTES) throw new Error('The file must be 20 MB or smaller.');
  const detectedMime = detectMime(input.data);
  if (!detectedMime || detectedMime !== expectedMime) {
    throw new Error('The file content does not match its file type. Please choose a valid PDF or image.');
  }
  if (input.mimeType && input.mimeType !== 'application/octet-stream' && input.mimeType !== expectedMime) {
    throw new Error('The browser-reported file type does not match the uploaded content.');
  }

  await mkdir(ASSET_ROOT, { recursive: true });
  const assetKey = `${randomUUID()}${extension === '.jpeg' ? '.jpg' : extension}`;
  await writeFile(join(ASSET_ROOT, assetKey), input.data, { flag: 'wx', mode: 0o640 });
  return {
    assetUrl: `/api/v1/cms/premium-content/assets/${assetKey}`,
    assetName: filename,
    assetMimeType: expectedMime,
    assetSize: input.data.length,
    contentType: expectedMime === 'application/pdf' ? 'pdf' : 'image',
  };
}

export async function readPremiumContentAsset(assetKey: string) {
  if (!SAFE_ASSET_KEY.test(assetKey)) throw new Error('Asset not found.');
  const path = join(ASSET_ROOT, assetKey);
  const fileInfo = await stat(path).catch(() => null);
  if (!fileInfo?.isFile()) throw new Error('Asset not found.');
  return {
    data: await readFile(path),
    mimeType: MIME_BY_EXTENSION[extname(assetKey).toLowerCase()] || 'application/octet-stream',
    fileName: assetKey,
  };
}
