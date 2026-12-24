import { EmptyState } from "../components/EmptyState";
import { ProductImage } from "../components/ProductImage";
import { Stepper } from "../components/Stepper";
import { formatNumber, formatRupiah } from "../utils/formatters";
import { joinCart } from "../utils/market";

export function CartPage({ user, cart, products, onUpdateCart, onRemoveCartItem }) {
  if (!user) {
    return (
      <main className="page narrow">
        <EmptyState title="Masuk untuk membuka keranjang" action={{ label: "Masuk akun", path: "/masuk" }}>
          Isi keranjang disimpan di akun Anda.
        </EmptyState>
      </main>
    );
  }

  const cartItems = joinCart(cart, products);

  if (!cartItems.length) {
    return (
      <main className="page narrow">
        <EmptyState
          title="Keranjang masih kosong"
          action={{ label: "Lihat pasar pangan", path: "/pasar-pangan" }}
        >
          Pilih hasil panen dari pasar, lalu selesaikan pesanannya di sini.
        </EmptyState>
      </main>
    );
  }

  const total = cartItems.reduce((sum, item) => sum + item.quantity * item.product.price, 0);

  return (
    <main className="page">
      <h1>Keranjang</h1>

      <div className="split">
        <ul className="cart-list">
          {cartItems.map(({ product, quantity }) => (
            <li key={product.id}>
              <a href={`#/produk/${encodeURIComponent(product.id)}`} tabIndex={-1} aria-hidden="true">
                <ProductImage product={product} sizes="112px" />
              </a>
              <div className="cart-copy">
                <h2>
                  <a href={`#/produk/${encodeURIComponent(product.id)}`}>{product.name}</a>
                </h2>
                <p>{product.producer}</p>
                <p>
                  {formatRupiah(product.price)} / {product.unit}
                </p>
                {quantity > product.stock ? (
                  <p className="field-error">
                    Stok tinggal {formatNumber(product.stock)} {product.unit}
                  </p>
                ) : null}
              </div>
              <div className="cart-line">
                <Stepper
                  value={quantity}
                  max={product.stock}
                  unit={product.unit}
                  name={product.name}
                  onChange={(next) => onUpdateCart(product.id, next)}
                  onRemove={() => onRemoveCartItem(product.id)}
                />
                <strong className="cart-subtotal">{formatRupiah(quantity * product.price)}</strong>
              </div>
            </li>
          ))}
        </ul>

        <aside className="summary" aria-label="Ringkasan keranjang">
          <div className="summary-pay">
            <div className="summary-total">
              <span>Total {formatNumber(cartItems.length)} produk</span>
              <strong>{formatRupiah(total)}</strong>
            </div>
            <a className="btn btn-primary btn-large btn-full" href="#/pembayaran">
              Lanjut bayar
            </a>
          </div>
          <p className="note">Ongkos kirim dihitung di langkah berikutnya.</p>
        </aside>
      </div>
    </main>
  );
}
