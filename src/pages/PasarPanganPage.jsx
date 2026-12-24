import { useMemo, useState } from "react";
import { Icon } from "../components/Icon";
import { Produce, produceFor } from "../components/Produce";
import { ProductCard } from "../components/ProductCard";

export function PasarPanganPage({ products, cart, ...cartActions }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");

  const categories = useMemo(
    () => ["Semua", ...new Set(products.map((product) => product.category))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    return products.filter(
      (product) =>
        (category === "Semua" || product.category === category) &&
        [product.name, product.producer, product.location, product.category]
          .join(" ")
          .toLowerCase()
          .includes(keyword)
    );
  }, [category, products, query]);

  const resetFilters = () => {
    setQuery("");
    setCategory("Semua");
  };

  return (
    <main className="page market">
      <div className="market-band">
        <div className="market-head">
          <h1>Pasar pangan</h1>
          <div className="search">
            <Icon name="search" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari produk, desa, atau petani"
              aria-label="Cari produk, desa, atau petani"
            />
          </div>
        </div>

        <div className="chips picture-chips" role="group" aria-label="Kategori">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              <Produce name={produceFor(item)} size={38} />
              {item}
            </button>
          ))}
        </div>
      </div>

      <p className="result-count" role="status">
        {filteredProducts.length} produk
      </p>

      {filteredProducts.length ? (
        <ul className="product-grid">
          {filteredProducts.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              quantity={cart.find((item) => item.productId === product.id)?.quantity}
              eager={index < 4}
              {...cartActions}
            />
          ))}
        </ul>
      ) : (
        <div className="empty-state">
          <Produce name="keranjang" size={140} />
          <h2>Belum ada yang cocok</h2>
          <p>Coba kata kunci lain, atau tampilkan lagi semua produk.</p>
          <button type="button" className="btn btn-primary" onClick={resetFilters}>
            Tampilkan semua
          </button>
        </div>
      )}
    </main>
  );
}
