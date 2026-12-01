"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/**
 * next/image that fades in once the file has loaded, instead of popping in
 * line by line. Styling lives in globals.css (.fade-image / .is-loaded).
 */
export default function FadeImage({ className, onLoad, alt, ...props }: ImageProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <Image
      {...props}
      alt={alt}
      className={["fade-image", loaded && "is-loaded", className].filter(Boolean).join(" ")}
      onLoad={(e) => {
        setLoaded(true);
        onLoad?.(e);
      }}
    />
  );
}
