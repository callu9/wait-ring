"use client";

import Image, { type ImageLoaderProps, type ImageProps } from "next/image";

// Unsplash CDN 이 폭에 맞춰 줄여 주므로 Next 이미지 서버를 거치지 않고 srcset 을 만든다.
function unsplashLoader({ quality, src, width }: ImageLoaderProps) {
  return `${src}?auto=format&fit=crop&w=${width}&q=${quality ?? 70}`;
}

export function Photo({ alt, ...props }: Omit<ImageProps, "loader">) {
  return <Image alt={alt} loader={unsplashLoader} {...props} />;
}
