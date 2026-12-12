"use client";

import Image from "next/image";
import { useState } from "react";

export default function PokemonImage({ src, alt, size }: { src: string; alt: string; size: number }) {
  const [failed, setFailed] = useState(false);
  return <Image src={failed ? "/image/no_image.jpg" : src} alt={alt}
    width={size} height={size} onError={() => setFailed(true)} />;
}
