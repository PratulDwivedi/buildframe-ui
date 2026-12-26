import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { shareJpeg } from './pictures';

const blue = { r: 20, g: 40, b: 200 };
/** A wide logo: clear, with a blue bar from edge to edge. */
const wideLogo = async () => {
  const bar = await sharp({ create: { width: 1600, height: 200, channels: 3, background: blue } }).png().toBuffer();
  return sharp({ create: { width: 1600, height: 500, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: bar }]).png().toBuffer();
};
const pixel = async (jpeg: Uint8Array, x: number, y: number) => {
  const { data, info } = await sharp(jpeg).raw().toBuffer({ resolveWithObject: true });
  const i = (y * info.width + x) * info.channels;
  return [data[i]!, data[i + 1]!, data[i + 2]!];
};
const isWhite = (p: number[]) => p.every((v) => v > 240);

describe('shareJpeg', () => {
  it('shows a wide see-through logo whole, on white', async () => {
    const out = await shareJpeg(new Uint8Array(await wideLogo()).buffer);
    expect(await sharp(out).metadata()).toMatchObject({ width: 1200, height: 630, format: 'jpeg' });
    expect(isWhite(await pixel(out, 20, 315))).toBe(true);
    expect(isWhite(await pixel(out, 1180, 315))).toBe(true);
  });
  it('fills the card with a wide photo, also one with an unused alpha channel', async () => {
    const photo = await sharp({ create: { width: 1600, height: 900, channels: 4, background: { ...blue, alpha: 1 } } }).png().toBuffer();
    const out = await shareJpeg(new Uint8Array(photo).buffer);
    expect(isWhite(await pixel(out, 5, 5))).toBe(false);
  });
});
