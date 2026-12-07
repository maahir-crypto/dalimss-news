import Image from "next/image";
import { isOptimizableImageSrc } from "@/lib/optimizableImage";

interface ArticleLeadImageProps {
  src: string;
  alt: string;
  priority?: boolean;
  sizes?: string;
}

/**
 * Article lead image. The frame is always 16:9 and the photo covers it,
 * including older files that were not cropped on the way in.
 */
export default function ArticleLeadImage({
  src,
  alt,
  priority = false,
  sizes = "(max-width: 768px) 100vw, 768px",
}: ArticleLeadImageProps) {
  return (
    <div className="story-frame w-full rounded-md" style={{ aspectRatio: "16 / 9" }}>
      {isOptimizableImageSrc(src) ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          quality={70}
          className="object-cover"
          {...(priority ? { priority: true } : { loading: "lazy" as const })}
        />
      ) : (
        <img
          src={src}
          alt={alt}
          width={1600}
          height={900}
          className="h-full w-full object-cover"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
        />
      )}
    </div>
  );
}
