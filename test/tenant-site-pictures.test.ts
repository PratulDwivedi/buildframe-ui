// @vitest-environment node
import sharp, { type Sharp } from 'sharp';
import { describe, expect, it } from 'vitest';
import { shareJpeg, smallerPicture } from '../src/tenant-site/pictures';

const picture = async (width: number, height: number) => {
  const buf = await sharp({ create: { width, height, channels: 3, background: 'red', noise: { type: 'gaussian', mean: 128, sigma: 30 } } }).webp().toBuffer();
  return new Uint8Array(buf).buffer as ArrayBuffer;
};
const corner = async (jpeg: Uint8Array) => [...(await sharp(jpeg).extract({ left: 2, top: 2, width: 1, height: 1 }).raw().toBuffer())];

describe('shareJpeg', () => {
  it('is a JPEG of 1200 by 630 under the 600 KB WhatsApp takes, even for a noisy photo', async () => {
    const out = await shareJpeg(await picture(1920, 1440));
    expect(await sharp(out).metadata()).toMatchObject({ format: 'jpeg', width: 1200, height: 630 });
    expect(out.byteLength).toBeLessThan(600_000);
  });

  it('sets a small logo on white instead of cutting it', async () => {
    const out = await shareJpeg(await picture(207, 256));
    expect(await sharp(out).metadata()).toMatchObject({ width: 1200, height: 630 });
    expect(Math.min(...(await corner(out)))).toBeGreaterThan(250);
  });

  it('shows a tall photo whole over itself, not small on white', async () => {
    const out = await shareJpeg(await picture(900, 1600));
    expect(await sharp(out).metadata()).toMatchObject({ width: 1200, height: 630 });
    expect(Math.max(...(await corner(out)))).toBeLessThan(250);
  });

  it('refuses what is not a picture', async () => {
    await expect(shareJpeg(new TextEncoder().encode('hello').buffer as ArrayBuffer)).rejects.toThrow();
  });
});

const from = async (s: Sharp) => new Uint8Array(await s.toBuffer()).buffer as ArrayBuffer;
const plain = (width: number, height: number, alpha = 1) => sharp({ create: { width, height, channels: 4, background: { r: 200, g: 20, b: 20, alpha } } });

describe('smallerPicture', () => {
  it('keeps the shape and never enlarges', async () => {
    expect(await sharp((await smallerPicture(await from(plain(1920, 1440).jpeg()), 480)).body).metadata()).toMatchObject({ format: 'webp', width: 480, height: 360 });
    expect(await sharp((await smallerPicture(await from(plain(200, 100).png()), 480)).body).metadata()).toMatchObject({ width: 200, height: 100 });
  });
  it('keeps a logo see-through', async () => {
    const { body } = await smallerPicture(await from(plain(600, 300, 0).png()), 480);
    expect((await sharp(body).ensureAlpha().raw().toBuffer())[3]).toBe(0);
  });
  it('refuses a moving picture', async () => {
    const frames = await from(sharp([await plain(20, 20).png().toBuffer(), await plain(20, 20, 0).png().toBuffer()], { join: { animated: true } }).webp());
    await expect(smallerPicture(frames, 480)).rejects.toThrow('moving');
  });
});
