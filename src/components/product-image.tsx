"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/**
 * next/image with a local fallback. Remote demo photography can fail (offline,
 * rate limits, optimizer errors); rather than showing a broken image we swap in
 * the bundled placeholder.
 */
export function ProductImage({ fill, className, alt, ...rest }: ImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src="/placeholder.svg"
        alt={alt}
        className={className}
        style={
          fill
            ? {
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }
            : undefined
        }
      />
    );
  }

  return (
    <Image
      {...rest}
      fill={fill}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
