import * as React from "react";
import { phoneSizes, pictureSet } from "./picture-size";

/**
 * A picture on a tenant's public site, at the size the screen needs. `sizes` says how wide it is drawn, widest screen first and the phone's width last: "(min-width: 640px) 50vw, 100vw".
 * `priority`: the picture a visitor sees first, one to a page; every other loads as it comes near the screen. Works in server components.
 */
export function SitePicture({ src, alt, sizes, priority = false, ...rest }: { src: string; alt: string; sizes: string; priority?: boolean } & Omit<React.ComponentProps<"img">, "src" | "srcSet" | "alt" | "sizes">) {
  const set = pictureSet(src);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- the tenant's own upload, sized by the /files route
    <img alt={alt} sizes={set.srcSet ? phoneSizes(sizes) : undefined} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" {...rest} srcSet={set.srcSet} src={set.src} />
  );
}
