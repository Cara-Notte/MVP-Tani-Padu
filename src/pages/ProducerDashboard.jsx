import { useMemo, useState } from "react";
import { Dialog } from "../components/Dialog";
import { Field, focusFirstError } from "../components/Field";
import { Icon } from "../components/Icon";
import { Sparkline } from "../components/LineChart";
import { Caping, Produce, produceFor } from "../components/Produce";
import { ProductImage } from "../components/ProductImage";
import { StatusBadge } from "../components/StatusBadge";
import { formatNumber, formatRupiah } from "../utils/formatters";
import { directionOf, formatPercent } from "../utils/market";
import { readProductPhoto } from "../utils/photo";

const lowStockLimit = 70;
const forecastDirections = { "Cenderung naik": "up", "Cenderung turun": "down", Stabil: "flat" };

function roundPrice(value) {
  return Math.max(1000, Math.round((Number(value) || 0) / 100) * 100);
}

function commoditySensitivity(product) {
  const text = `${product.name} ${product.category}`.toLowerCase();
  if (text.includes("cabai")) return 1.35;
  if (text.includes("bawang")) return 1.05;
  if (text.includes("beras")) return 0.62;
  if (text.includes("tomat")) return 0.72;
  if (text.includes("bayam") || text.includes("sayur")) return 0.54;
  if (text.includes("jagung")) return 0.38;
  return 0.58;
}

function productSalesQuantity(product, transactions) {
  return transactions.reduce(
    (sum, transaction) =>
      sum +
      transaction.items
        .filter((item) => item.productId === product.id)
        .reduce((itemSum, item) => itemSum + Number(item.quantity || 0), 0),
    0
  );
}

function buildProductForecast(product, transactions) {
  const price = Number(product.price) || 0;
  const stock = Number(product.stock) || 0;
  const soldQuantity = productSalesQuantity(product, transactions);
  const sensitivity = commoditySensitivity(product);
  const stockPressure = stock <= 60 ? 1.18 : stock <= 120 ? 0.66 : stock >= 300 ? -0.36 : 0.16;
  const demandPressure = soldQuantity ? Math.min(1.1, soldQuantity / Math.max(6, stock * 0.06)) : 0.22;
  const pressureScore = sensitivity + stockPressure + demandPressure - 1.25;
  const dailyRate = Math.max(-0.0025, Math.min(0.0045, pressureScore * 0.0017));
  const sevenDayPrice = roundPrice(price * (1 + dailyRate * 7));
  const thirtyDayPrice = roundPrice(price * (1 + dailyRate * 30));
  const thirtyDayChangePercent = ((thirtyDayPrice - price) / Math.max(1, price)) * 100;
  const status =
    thirtyDayChangePercent > 2.4
      ? "Cenderung naik"
      : thirtyDayChangePercent < -1.4
        ? "Cenderung turun"
        : "Stabil";
  const series = [0, 4, 7, 14, 21, 30].map((day, index) => {
    const wave = Math.sin(index * 0.9) * price * 0.006;
    return roundPrice(price * (1 + dailyRate * day) + wave);
  });
  return {
    series,
    sevenDayChangePercent: ((sevenDayPrice - price) / Math.max(1, price)) * 100,
    sevenDayPrice,
    status,
    thirtyDayChangePercent,
    thirtyDayPrice
  };
}

const emptyForm = {
  name: "",
  category: "",
  location: "",
  price: "",
  unit: "kg",
  stock: "",
  description: "",
  imageUrl: "",
  imageName: ""
};

function validateProduct(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Isi nama produk.";
  if (!form.category.trim()) errors.category = "Isi kategori.";
  if (!form.location.trim()) errors.location = "Isi desa asal.";
  if (!(Number(form.price) > 0)) errors.price = "Isi harga lebih dari 0.";
  if (String(form.stock).trim() === "" || !(Number(form.stock) >= 0))
    errors.stock = "Isi jumlah stok, boleh 0.";
  return errors;
}

function ProductDialog({ product, suggestedPrice, categories, onClose, onSave }) {
  const [form, setForm] = useState(() => ({
    ...Object.fromEntries(Object.keys(emptyForm).map((key) => [key, product?.[key] ?? emptyForm[key]])),
    ...(suggestedPrice ? { price: suggestedPrice.price } : {})
  }));
  const [errors, setErrors] = useState({});

  const update = (values) => {
    setForm((current) => ({ ...current, ...values }));
    setErrors((current) => ({
      ...current,
      ...Object.fromEntries(Object.keys(values).map((key) => [key, ""]))
    }));
  };

  const bind = (field) => ({
    value: form[field],
    error: errors[field],
    onChange: (event) => update({ [field]: event.target.value })
  });

  const handlePhoto = async (event) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    try {
      update({ imageUrl: await readProductPhoto(file), imageName: file.name });
    } catch (error) {
      setErrors((current) => ({ ...current, imageUrl: error.message }));
    }
    input.value = "";
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateProduct(form);

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      focusFirstError(event.currentTarget);
      return;
    }

    onSave({ ...form, price: Number(form.price), stock: Number(form.stock) });
  };

  return (
    <Dialog title={product ? `Edit ${product.name}` : "Tambah produk"} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="photo-field">
          <ProductImage product={form} sizes="112px" alt={form.imageUrl ? "Pratinjau foto produk" : ""} />
          <div>
            <div className="actions">
              <label className="btn btn-secondary file-btn">
                <input type="file" accept="image/*" onChange={handlePhoto} />
                {form.imageUrl ? "Ganti foto" : "Pilih foto"}
              </label>
              {form.imageUrl ? (
                <button
                  type="button"
                  className="btn btn-quiet"
                  onClick={() => update({ imageUrl: "", imageName: "" })}
                >
                  Hapus foto
                </button>
              ) : null}
            </div>
            <p
              className={errors.imageUrl ? "field-error" : "field-hint"}
              role={errors.imageUrl ? "alert" : undefined}
            >
              {errors.imageUrl || form.imageName || "Foto terang membantu pembeli memilih. Maksimal 10 MB."}
            </p>
          </div>
        </div>

        <Field label="Nama produk" {...bind("name")} />
        <div className="form-pair">
          <Field label="Kategori" list="product-categories" {...bind("category")} />
          <Field label="Desa asal" {...bind("location")} />
        </div>
        <datalist id="product-categories">
          {categories.map((category) => (
            <option key={category} value={category} />
          ))}
        </datalist>
        <div className="form-trio">
          <Field
            label="Harga (Rp)"
            hint={suggestedPrice ? `Dari perkiraan ${suggestedPrice.horizon}.` : undefined}
            type="number"
            inputMode="numeric"
            min="0"
            {...bind("price")}
          />
          <Field label="Satuan" as="select" {...bind("unit")}>
            {["kg", "ikat", "karung", "buah"].map((unit) => (
              <option key={unit}>{unit}</option>
            ))}
          </Field>
          <Field label="Stok" type="number" inputMode="numeric" min="0" {...bind("stock")} />
        </div>
        <Field as="textarea" rows={3} label="Deskripsi (opsional)" {...bind("description")} />
        <button className="btn btn-primary btn-large btn-full" type="submit">
          {product ? "Simpan perubahan" : "Tambah produk"}
        </button>
      </form>
    </Dialog>
  );
}

function ForecastTable({ products, transactions, onApplyPrice }) {
  return (
    <section className="dash-section">
      <h2>Perkiraan harga</h2>
      <p className="lead">
        Simulasi dari stok dan penjualan Anda, bukan data pasar. Pilih harga untuk memakainya.
      </p>
      <table className="data-table forecast-table">
        <thead>
          <tr>
            <th scope="col">Produk</th>
            <th scope="col" className="wide-only">
              30 hari ke depan
            </th>
            <th scope="col">7 hari</th>
            <th scope="col">30 hari</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const forecast = buildProductForecast(product, transactions);
            const options = [
              ["7 hari", forecast.sevenDayPrice, forecast.sevenDayChangePercent],
              ["30 hari", forecast.thirtyDayPrice, forecast.thirtyDayChangePercent]
            ];

            return (
              <tr key={product.id}>
                <th scope="row">
                  {product.name}
                  <small>Kini {formatRupiah(product.price)}</small>
                </th>
                <td className="wide-only">
                  <span className="trend-cell">
                    <Sparkline
                      series={forecast.series}
                      direction={forecastDirections[forecast.status]}
                      live
                    />
                    {forecast.status}
                  </span>
                </td>
                {options.map(([horizon, price, change]) => (
                  <td key={horizon}>
                    <button
                      type="button"
                      className="price-option"
                      onClick={() => onApplyPrice(product, { price, horizon })}
                      aria-label={`Pakai ${formatRupiah(price)} untuk ${product.name}, perkiraan ${horizon}`}
                    >
                      {formatRupiah(price)}
                      <small className={`change-${directionOf(change)}`}>{formatPercent(change)}</small>
                    </button>
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 4 || hour >= 18) return "Selamat malam";
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  return "Selamat sore";
}

function orderNeedsWork(order) {
  return order.status === "Perlu Diproses" || order.status === "Pembayaran Dicatat";
}

function OrderTable({ orders }) {
  return (
    <section className="dash-section" id="pesanan">
      <h2>Pesanan masuk</h2>
      {orders.length ? (
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Pembeli</th>
              <th scope="col" className="wide-only">
                Isi
              </th>
              <th scope="col">Status</th>
              <th scope="col" className="num">
                Nilai
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <th scope="row">
                  {order.customer}
                  <small>{order.id}</small>
                </th>
                <td className="wide-only">{order.itemCount} produk</td>
                <td>
                  <StatusBadge variant={orderNeedsWork(order) ? "warning" : "success"}>
                    {order.status}
                  </StatusBadge>
                </td>
                <td className="num">{formatRupiah(order.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="lead">Belum ada pesanan. Pesanan pembeli akan muncul di sini.</p>
      )}
    </section>
  );
}

export function ProducerDashboard({
  user,
  products,
  orders,
  transactions,
  onSaveProduct,
  onDeleteProduct,
  onNotify
}) {
  const [dialog, setDialog] = useState(null);

  const myProducts = useMemo(
    () => products.filter((product) => product.ownerEmail === user.email),
    [products, user.email]
  );
  const myTransactions = useMemo(
    () => transactions.filter((entry) => entry.items.some((item) => item.producerEmail === user.email)),
    [transactions, user.email]
  );
  const myOrders = useMemo(() => {
    const fromCheckout = myTransactions.map((transaction) => {
      const items = transaction.items.filter((item) => item.producerEmail === user.email);
      return {
        id: transaction.id,
        customer: transaction.customerName,
        itemCount: items.length,
        total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
        status: transaction.status
      };
    });
    return [...fromCheckout.reverse(), ...orders.filter((order) => order.producerEmail === user.email)];
  }, [myTransactions, orders, user.email]);

  const lowStock = myProducts
    .filter((product) => Number(product.stock) <= lowStockLimit)
    .sort((first, second) => first.stock - second.stock);
  const pendingOrders = myOrders.filter(orderNeedsWork);
  const income = myOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const activeProducts = myProducts.filter((product) => Number(product.stock) > 0).length;

  const handleSave = (payload) => {
    onSaveProduct(
      {
        ...payload,
        producer: user.producerProfile?.businessName || user.name,
        ownerEmail: user.email,
        imageTone: payload.category.toLowerCase().replace(/\s+/g, "-")
      },
      dialog.product?.id
    );
    onNotify(dialog.product ? `${payload.name} diperbarui.` : `${payload.name} sudah tampil di pasar.`);
    setDialog(null);
  };

  const handleDelete = () => {
    onDeleteProduct(dialog.product.id);
    onNotify(`${dialog.product.name} dihapus dari pasar.`);
    setDialog(null);
  };

  return (
    <main className="page dashboard">
      <div className="dash-head">
        <Caping size={84} />
        <div>
          <h1>{user.producerProfile?.businessName || user.name}</h1>
          <p>
            {greeting()}. {formatNumber(activeProducts)} produk dijual, {formatNumber(myOrders.length)}{" "}
            pesanan senilai <strong>{formatRupiah(income)}</strong>
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setDialog({ type: "edit" })}>
          <Icon name="plus" size={18} />
          Tambah produk
        </button>
      </div>

      {pendingOrders.length || lowStock.length ? (
        <section className="attention" aria-labelledby="attention-title">
          <h2 id="attention-title">Perlu perhatian</h2>
          <ul>
            {pendingOrders.length ? (
              <li>
                <Produce name="keranjang" size={52} />
                <span>
                  <strong>{formatNumber(pendingOrders.length)} pesanan</strong> menunggu diproses
                </span>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => document.getElementById("pesanan")?.scrollIntoView()}
                >
                  Lihat pesanan
                </button>
              </li>
            ) : null}
            {lowStock.map((product) => (
              <li key={product.id} className="is-critical">
                <Produce name={produceFor(product.name, product.category)} size={52} />
                <span>
                  <strong>{product.name}</strong>{" "}
                  {product.stock > 0 ? `tinggal ${formatNumber(product.stock)} ${product.unit}` : "habis"}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setDialog({ type: "edit", product })}
                >
                  Perbarui stok
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="dash-section">
        <h2>Produk Anda</h2>
        {myProducts.length ? (
          <ul className="stock-list">
            {myProducts.map((product) => (
              <li key={product.id}>
                <ProductImage product={product} sizes="64px" />
                <div className="stock-name">
                  <strong>{product.name}</strong>
                  <small>
                    {product.category}, {product.location}
                  </small>
                </div>
                <span className="stock-price">
                  {formatRupiah(product.price)} <small>/ {product.unit}</small>
                </span>
                <span className="stock-amount">
                  {formatNumber(product.stock)} {product.unit}
                </span>
                <div className="row-actions">
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => setDialog({ type: "edit", product })}
                    aria-label={`Edit ${product.name}`}
                  >
                    <Icon name="edit" />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => setDialog({ type: "delete", product })}
                    aria-label={`Hapus ${product.name}`}
                  >
                    <Icon name="trash" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-state">
            <Produce name="keranjang" size={140} />
            <h3>Belum ada produk</h3>
            <p>Tambahkan hasil panen pertama Anda agar terlihat oleh pembeli.</p>
            <button type="button" className="btn btn-primary" onClick={() => setDialog({ type: "edit" })}>
              Tambah produk
            </button>
          </div>
        )}
      </section>

      <OrderTable orders={myOrders} />

      {myProducts.length ? (
        <ForecastTable
          products={myProducts}
          transactions={myTransactions}
          onApplyPrice={(product, suggestedPrice) => setDialog({ type: "edit", product, suggestedPrice })}
        />
      ) : null}

      {dialog?.type === "edit" ? (
        <ProductDialog
          product={dialog.product}
          suggestedPrice={dialog.suggestedPrice}
          categories={[...new Set(products.map((product) => product.category))]}
          onClose={() => setDialog(null)}
          onSave={handleSave}
        />
      ) : null}

      {dialog?.type === "delete" ? (
        <Dialog title={`Hapus ${dialog.product.name}?`} size="small" onClose={() => setDialog(null)}>
          <p>Produk ini hilang dari pasar dan dari keranjang Anda. Tindakan ini tidak bisa dibatalkan.</p>
          <div className="actions actions-end">
            <button type="button" className="btn btn-secondary" onClick={() => setDialog(null)}>
              Batal
            </button>
            <button type="button" className="btn btn-danger" onClick={handleDelete}>
              Hapus produk
            </button>
          </div>
        </Dialog>
      ) : null}
    </main>
  );
}
