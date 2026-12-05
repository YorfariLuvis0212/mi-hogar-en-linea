import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { verifiedPhoto } from "@/lib/verified-media";
export function PropertyPhoto({
  url,
  alt,
  large = false,
  priority = false,
}: {
  url: string | null;
  alt?: string;
  large?: boolean;
  priority?: boolean;
}) {
  const photo = verifiedPhoto(url);
  return (
    <div className={"property-photo " + (large ? "large" : "")}>
      {photo ? (
        <Image
          src={photo.src}
          alt={alt ?? photo.alt}
          fill
          priority={priority}
          sizes={
            large
              ? "(min-width: 800px) 65vw, 100vw"
              : "(min-width: 900px) 32vw, 100vw"
          }
        />
      ) : (
        <span>
          <ImageIcon size={21} aria-hidden="true" />
          Sin foto disponible
        </span>
      )}
    </div>
  );
}
