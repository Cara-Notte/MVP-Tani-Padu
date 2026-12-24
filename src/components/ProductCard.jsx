import { flyToCart } from "../utils/flyToCart";
import { formatNumber } from "../utils/formatters";
import { Icon } from "./Icon";
import { PriceTag } from "./PriceTag";
import { ProductImage } from "./ProductImage";
import { StatusBadge } from "./StatusBadge";
import { Stepper } from "./Stepper";

export function ProductCard({ product, quantity, onAddToCart, onUpdateCart, onRemoveCartItem, eager }) {
  const stock = Number(product.stock) || 0;

  return (
    <li className="product-card">
      <a className="product-link" href={`#/produk/${encodeURIComponent(product.id)}`}>
        <span className="lapak">
          <ProductImage product={product} sizes="(max-width: 720px) 48vw, 370px" eager={eager} />
          {stock <= 0 ? <StatusBadge>Habis</StatusBadge> : null}
          {stock > 0 && stock <= 70 ? (
            <StatusBadge variant="warning">
              Sisa {formatNumber(stock)} {product.unit}
            </StatusBadge>
          ) : null}
          <PriceTag price={product.price} unit={product.unit} />
        </span>
        <h3>{product.name}</h3>
        <p className="product-origin">{product.location}</p>
      </a>
      {quantity ? (
        <Stepper
          value={quantity}
          max={stock}
          unit={product.unit}
          name={product.name}
          onChange={(next) => onUpdateCart(product.id, next)}
          onRemove={() => onRemoveCartItem(product.id)}
        />
      ) : (
        <button
          type="button"
          className="btn btn-soft btn-full"
          onClick={(event) => {
            // A keyboard press has no pointer detail; those users get the change without the show.
            const photo = event.currentTarget.closest(".product-card").querySelector(".photo img");
            if (onAddToCart(product.id, 1) && event.detail) flyToCart(photo);
          }}
          disabled={stock <= 0}
          aria-label={`Tambah ${product.name} ke keranjang`}
        >
          <Icon name="plus" size={18} />
          Tambah
        </button>
      )}
    </li>
  );
}
