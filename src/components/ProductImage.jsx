import { Produce, produceFor } from "./Produce";

const bundledPhoto = /^(\.\/assets\/products\/[a-z-]+)\.webp$/;

export function ProductImage({ product, sizes = "480px", alt = "", eager = false }) {
  if (!product.imageUrl) {
    return (
      <span className="photo photo-empty" role={alt ? "img" : undefined} aria-label={alt || undefined}>
        <Produce name={produceFor(product.name, product.category)} size={120} />
      </span>
    );
  }

  const match = bundledPhoto.exec(product.imageUrl);

  return (
    <span className="photo">
      <img
        src={product.imageUrl}
        srcSet={match ? `${match[1]}-480.webp 480w, ${match[1]}.webp 1000w` : undefined}
        sizes={match ? sizes : undefined}
        alt={alt}
        width="1000"
        height="1000"
        loading={eager ? undefined : "lazy"}
        decoding="async"
      />
    </span>
  );
}
