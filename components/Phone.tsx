import Image, { type StaticImageData } from "next/image";

export function Phone({ src, alt, className = "" }: { src: StaticImageData; alt: string; className?: string }) {
  return (
    <div className={`phone ${className}`}>
      <Image src={src} alt={alt} sizes="(max-width: 700px) 60vw, 300px" />
    </div>
  );
}
