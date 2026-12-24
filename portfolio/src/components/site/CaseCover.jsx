import Image from "next/image";

export function CaseCover({ src, alt, priority = false, className = "case-cover" }) {
  return (
    <figure className={className}>
      <Image
        src={src}
        alt={alt}
        width={1152}
        height={720}
        priority={priority}
        sizes="(max-width: 960px) 100vw, 1200px"
      />
    </figure>
  );
}
