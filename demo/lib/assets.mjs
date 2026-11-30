// The demo council's files: the Admit logo in each theme, and a made-up extra hours terms PDF.
// They are uploaded where Admit keeps organisation files, under the same key pattern its
// settings page uses, and referenced from the organisation record.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import sharp from 'sharp';
import { DEV } from '../config.mjs';

const assetsDir = fileURLToPath(new URL('../../src/assets/', import.meta.url));
const s3 = new S3Client({ region: DEV.region });

async function upload(filename, body, contentType) {
  const key = `public/${Date.now()}_${filename}`;
  await s3.send(new PutObjectCommand({ Bucket: DEV.publicBucket, Key: key, Body: body, ContentType: contentType }));
  // Admit stores the key and the storage library's path to it, which repeats the "public/" level
  return { key, reference: `public/${key}`, filename };
}

async function wordmark(theme) {
  const svg = await readFile(`${assetsDir}logo-${theme}.svg`);
  return sharp(svg, { density: 400 }).resize({ height: 104 }).png().toBuffer();
}

/** The mark alone (the first two shapes of the wordmark), centred on a square */
async function mark(theme) {
  const svg = await readFile(`${assetsDir}logo-${theme}.svg`, 'utf8');
  const paths = [...svg.matchAll(/<path [^>]*\/>/g)].slice(0, 2).map((m) => m[0]).join('');
  const square = `<svg xmlns="http://www.w3.org/2000/svg" width="31" height="31" viewBox="-2 -2 31 31">${paths}</svg>`;
  return sharp(Buffer.from(square), { density: 1200 }).resize(256, 256).png().toBuffer();
}

/** A one-page PDF of plain text lines, written by hand so no PDF library is needed */
function textPdf(lines) {
  const escape = (s) => s.replace(/[\\()]/g, (c) => `\\${c}`);
  const content = ['BT', '/F1 12 Tf', '14 TL', '56 780 Td', ...lines.map((l) => `(${escape(l)}) Tj T*`), 'ET'].join('\n');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((body, i) => {
    const at = Buffer.byteLength(pdf);
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return at;
  });
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('');
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf);
}

export async function uploadDemoAssets() {
  return {
    logo: await upload('admit-logo.png', await wordmark('light'), 'image/png'),
    darkLogo: await upload('admit-logo-dark.png', await wordmark('dark'), 'image/png'),
    icon: await upload('admit-icon.png', await mark('light'), 'image/png'),
    darkIcon: await upload('admit-icon-dark.png', await mark('dark'), 'image/png'),
    benhTAndC: await upload(
      'extra-hours-terms.pdf',
      textPdf([
        'Extra hours: terms and conditions',
        '',
        'This is a made-up document for the Admit demo council.',
        'Each council writes its own terms for extra hours.',
      ]),
      'application/pdf',
    ),
  };
}
