import { useState } from "react";
import { EmptyState } from "../components/EmptyState";
import { Icon } from "../components/Icon";
import { PriceTag } from "../components/PriceTag";
import { Produce, produceFor } from "../components/Produce";
import { ProductImage } from "../components/ProductImage";
import { StatusBadge } from "../components/StatusBadge";
import { Stepper } from "../components/Stepper";
import { flyToCart } from "../utils/flyToCart";
import { formatNumber, formatRupiah } from "../utils/formatters";

export function ProductDetailPage({ product, cart, onAddToCart }) {
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <main className="page narrow">
        <EmptyState
          title="Produk tidak ditemukan"
          action={{ label: "Ke pasar pangan", path: "/pasar-pangan" }}
        >
          Produk ini mungkin sudah dihapus oleh petaninya.
        </EmptyState>
      </main>
    );
  }

  const stock = Number(product.stock) || 0;
  const inCart = cart.find((item) => item.productId === product.id)?.quantity || 0;
  const remaining = Math.max(0, stock - inCart);
  const chosen = Math.min(quantity, Math.max(1, remaining));

  return (
    <main className="page">
      <a className="back-link" href="#/pasar-pangan">
        <Icon name="back" size={18} />
        Pasar pangan
      </a>

      <div className="detail">
        <div className="lapak detail-photo">
          <ProductImage
            product={product}
            alt={`Foto ${product.name}`}
            sizes="(max-width: 860px) 100vw, 560px"
            eager
          />
          <PriceTag price={product.price} unit={product.unit} large />
        </div>

        <div>
          <h1>{product.name}</h1>
          <p className="detail-description">{product.description}</p>

          <div className="grower">
            <Produce name={produceFor(product.name, product.category)} size={76} />
            <p>
              Ditanam oleh <strong>{product.producer}</strong> di {product.location}
            </p>
          </div>

          <dl className="facts">
            <div>
              <dt>Stok</dt>
              <dd>
                {stock <= 0 ? (
                  <StatusBadge>Habis</StatusBadge>
                ) : (
                  <>
                    {formatNumber(stock)} {product.unit}
                    {stock <= 70 ? <StatusBadge variant="warning">Terbatas</StatusBadge> : null}
                  </>
                )}
              </dd>
            </div>
          </dl>

          {remaining > 0 ? (
            <div className="buy-row">
              <Stepper
                value={chosen}
                max={remaining}
                unit={product.unit}
                name={product.name}
                onChange={setQuantity}
              />
              <button
                type="button"
                className="btn btn-primary btn-large"
                onClick={(event) => {
                  const photo = event.currentTarget.closest(".detail").querySelector(".photo img");
                  if (onAddToCart(product.id, chosen) && event.detail) flyToCart(photo);
                  setQuantity(1);
                }}
              >
                Tambah ke keranjang
                <span className="btn-amount">{formatRupiah(chosen * product.price)}</span>
              </button>
            </div>
          ) : null}
          {inCart ? (
            <p className="in-cart">
              <Icon name="check" size={18} />
              {formatNumber(inCart)} {product.unit} sudah di <a href="#/keranjang">keranjang</a>
            </p>
          ) : null}
        </div>
      </div>
    </main>
  );
}
