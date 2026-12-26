import sharp from "sharp";
import { SHARE_SIZE } from "./share-card";

// Drawing pictures again on the server, for a product's /files and /share routes. Needs `sharp` in the product (an optional peer of this package).

/** A picture far larger than an upload can be is refused before it is read into memory. */
const open = (picture: ArrayBuffer) => sharp(Buffer.from(picture), { limitInputPixels: 50_000_000 });

/** One smaller copy, for `resize` of createFilesRoute. A moving picture would lose its movement, so it is refused and goes out as uploaded. */
export async function smallerPicture(picture: ArrayBuffer, width: number): Promise<{ body: Uint8Array; type: string }> {
  const image = open(picture);
  if (((await image.metadata()).pages ?? 1) > 1) throw new Error("moving picture");
  return { body: await image.autoOrient().resize({ width, withoutEnlargement: true }).webp({ quality: 75 }).toBuffer(), type: "image/webp" };
}

/**
 * The picture of a link card, for createShareImageRoute. A wide photo fills the card. A tall or square one is shown whole, over a blurred copy of
 * itself. Anything small or see-through (a logo) is set in the middle on white, at most twice its size, so it is neither cut nor blurred.
 */
export async function shareJpeg(picture: ArrayBuffer): Promise<Uint8Array> {
  const { width, height } = SHARE_SIZE;
  const image = open(picture).autoOrient();
  const meta = await image.metadata();
  const { width: w = 0, height: h = 0 } = meta.autoOrient ?? {};
  // Some photos carry an unused alpha channel, so a see-through picture is one with a see-through pixel. A wide logo must not be cut either.
  const photo = w >= 600 && (!meta.hasAlpha || (await image.clone().stats()).isOpaque);
  let out;
  if (photo && w > h) out = image.resize(width, height, { fit: "cover" });
  else if (photo) {
    const whole = await image.clone().resize(width, height, { fit: "inside" }).toBuffer();
    out = sharp(await image.clone().resize(width, height, { fit: "cover" }).blur(40).modulate({ brightness: 0.8 }).toBuffer()).composite([{ input: whole }]);
  } else {
    const input = await image.resize(Math.min(width - 160, w * 2), Math.min(height - 120, h * 2), { fit: "inside" }).png().toBuffer();
    out = sharp({ create: { width, height, channels: 3, background: "white" } }).composite([{ input }]);
  }
  return out.flatten({ background: "white" }).jpeg({ quality: 78, mozjpeg: true }).toBuffer();
}
