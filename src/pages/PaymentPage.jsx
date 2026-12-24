import { useEffect, useMemo, useState } from "react";
import { EmptyState } from "../components/EmptyState";
import { Field, focusFirstError } from "../components/Field";
import { Icon } from "../components/Icon";
import { Nota } from "../components/Nota";
import { formatNumber, formatRupiah } from "../utils/formatters";
import { joinCart } from "../utils/market";

const paymentMethods = [
  {
    id: "transfer-bank",
    title: "Transfer Bank",
    icon: "bank",
    description: "Virtual account otomatis",
    codeLabel: "Nomor BCA Virtual Account",
    code: "8808 1207 2026"
  },
  {
    id: "qris",
    title: "QRIS",
    icon: "qr",
    description: "Pindai kode QR dari aplikasi pembayaran",
    codeLabel: "Kode QRIS Tani Padu",
    code: "TP-QRIS-RAJEG"
  },
  {
    id: "dompet-digital",
    title: "Dompet Digital",
    icon: "wallet",
    description: "Bayar dengan saldo dompet digital",
    codeLabel: "Nomor tujuan Dana, OVO, atau GoPay",
    code: "8808 1207 2026"
  }
];

const unitWeightKg = {
  kg: 1,
  karung: 25,
  ikat: 0.35,
  buah: 0.25
};

const courierOptions = [
  {
    id: "motor",
    title: "Kurir Motor",
    icon: "bike",
    capacityKg: 20,
    fee: 10000,
    description: "Belanja harian dan sayur ikat."
  },
  {
    id: "motor-box",
    title: "Motor Box Pangan",
    icon: "bike",
    capacityKg: 60,
    fee: 18000,
    description: "Beberapa komoditas, terlindung di dalam box."
  },
  {
    id: "pickup",
    title: "Mobil Pickup",
    icon: "truck",
    capacityKg: 300,
    fee: 45000,
    description: "Stok untuk warung atau pasar."
  },
  {
    id: "truk-ringan",
    title: "Truk Ringan",
    icon: "truck",
    capacityKg: 1000,
    fee: 95000,
    description: "Pengiriman besar, banyak karung."
  }
];

function estimateItemWeight(item) {
  const unit = String(item.product.unit || "kg").toLowerCase();
  const unitWeight = unitWeightKg[unit] || 1;
  return Number(item.quantity || 0) * unitWeight;
}

function formatWeight(weight) {
  const value = Number(weight) || 0;
  if (value < 1) return `${formatNumber(Math.round(value * 1000))} gram`;
  return `${formatNumber(Math.round(value * 10) / 10)} kg`;
}

function getRecommendedCourier(weight) {
  return (
    courierOptions.find((courier) => courier.capacityKg >= weight) ||
    courierOptions[courierOptions.length - 1]
  );
}

function OptionCard({ name, option, checked, disabled, onSelect, aside, children }) {
  return (
    <label className="option">
      <input
        type="radio"
        name={name}
        value={option.id}
        checked={checked}
        disabled={disabled}
        onChange={() => onSelect(option.id)}
      />
      <Icon name={option.icon} size={24} />
      <span className="option-copy">
        <strong>{option.title}</strong>
        <small>{children}</small>
      </span>
      {aside ? <span className="option-aside">{aside}</span> : null}
    </label>
  );
}

function Receipt({ result }) {
  return (
    <main className="page receipt">
      <h1>Pesanan diterima</h1>
      <p className="lead">
        Petani sedang menyiapkan pesanan Anda. {result.delivery.courierName} akan mengantarnya ke{" "}
        {result.delivery.address}.
      </p>
      <Nota
        number={result.id}
        buyer={result.delivery.receiver}
        date={result.createdAt}
        items={result.items.map((item) => ({ ...item, id: item.productId, name: item.productName }))}
        fees={[
          [result.delivery.courierName, result.delivery.deliveryFee],
          ["Biaya layanan", result.payment.serviceFee]
        ]}
        total={result.payment.paidTotal}
        paid
      />
      <p className="note">
        Dibayar dengan {result.payment.method}. Ini simulasi, tidak ada uang yang berpindah.
      </p>
      <div className="actions">
        <a className="btn btn-primary" href="#/pasar-pangan">
          Belanja lagi
        </a>
        <a className="btn btn-secondary" href="#/">
          Ke beranda
        </a>
      </div>
    </main>
  );
}

export function PaymentPage({ user, cart, products, onCheckout }) {
  const profile = user?.deliveryProfile || {};
  const [delivery, setDelivery] = useState({
    receiver: profile.receiverName || user?.name || "",
    phone: profile.phone || "",
    address: profile.address || "",
    note: ""
  });
  const [paymentMethod, setPaymentMethod] = useState(paymentMethods[0].id);
  const [courierId, setCourierId] = useState(courierOptions[0].id);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);

  const cartItems = useMemo(() => joinCart(cart, products), [cart, products]);
  const subtotal = cartItems.reduce((sum, item) => sum + item.quantity * item.product.price, 0);
  const estimatedWeightKg = cartItems.reduce((sum, item) => sum + estimateItemWeight(item), 0);
  const recommendedCourier = getRecommendedCourier(estimatedWeightKg);
  const selectedCourier = courierOptions.find((courier) => courier.id === courierId) || recommendedCourier;
  const selectedMethod = paymentMethods.find((method) => method.id === paymentMethod);
  const serviceFee = 2500;
  const total = subtotal + serviceFee + selectedCourier.fee;
  const isTooHeavy = estimatedWeightKg > courierOptions[courierOptions.length - 1].capacityKg;

  useEffect(() => {
    if (selectedCourier.capacityKg < estimatedWeightKg) setCourierId(recommendedCourier.id);
  }, [estimatedWeightKg, recommendedCourier.id, selectedCourier.capacityKg]);

  useEffect(() => {
    if (result) window.scrollTo(0, 0);
  }, [result]);

  if (!user) {
    return (
      <main className="page narrow">
        <EmptyState title="Masuk untuk membayar" action={{ label: "Masuk akun", path: "/masuk" }}>
          Pembayaran membutuhkan akun agar pesanan Anda tersimpan.
        </EmptyState>
      </main>
    );
  }

  if (result) return <Receipt result={result} />;

  if (!cartItems.length) {
    return (
      <main className="page narrow">
        <EmptyState
          title="Belum ada yang perlu dibayar"
          action={{ label: "Lihat pasar pangan", path: "/pasar-pangan" }}
        >
          Keranjang Anda masih kosong.
        </EmptyState>
      </main>
    );
  }

  const bind = (field) => ({
    value: delivery[field],
    error: errors[field],
    onChange: (event) => {
      setDelivery((value) => ({ ...value, [field]: event.target.value }));
      setErrors((value) => ({ ...value, [field]: "" }));
    }
  });

  const handlePay = (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const nextErrors = {};

    if (!delivery.receiver.trim()) nextErrors.receiver = "Isi nama penerima.";
    if (!delivery.phone.trim()) nextErrors.phone = "Isi nomor yang bisa dihubungi kurir.";
    if (!delivery.address.trim()) nextErrors.address = "Isi alamat pengantaran.";
    if (isTooHeavy) nextErrors.form = "Pesanan melebihi 1.000 kg. Kurangi jumlahnya di keranjang.";

    if (!Object.keys(nextErrors).length) {
      const checkoutResult = onCheckout({
        delivery: {
          courierId: selectedCourier.id,
          courierName: selectedCourier.title,
          courierCapacityKg: selectedCourier.capacityKg,
          deliveryFee: selectedCourier.fee,
          estimatedWeightKg,
          ...delivery
        },
        payment: { method: selectedMethod.title, serviceFee, paidTotal: total }
      });

      if (checkoutResult.ok) {
        setResult(checkoutResult.transaction);
        return;
      }
      nextErrors.form = checkoutResult.message;
    }

    setErrors(nextErrors);
    focusFirstError(formElement);
  };

  return (
    <main className="page">
      <a className="back-link" href="#/keranjang">
        <Icon name="back" size={18} />
        Keranjang
      </a>
      <h1>Pembayaran</h1>

      <form className="split checkout" onSubmit={handlePay} noValidate>
        <div>
          <section className="checkout-step">
            <h2>Alamat pengantaran</h2>
            <div className="form">
              <div className="form-pair">
                <Field label="Nama penerima" autoComplete="name" {...bind("receiver")} />
                <Field label="Nomor kontak" type="tel" autoComplete="tel" {...bind("phone")} />
              </div>
              <Field
                as="textarea"
                rows={3}
                label="Alamat lengkap"
                hint="Sertakan desa dan patokan."
                autoComplete="street-address"
                {...bind("address")}
              />
              <Field label="Catatan untuk petani (opsional)" {...bind("note")} />
            </div>
          </section>

          <fieldset className="checkout-step">
            <legend>Kurir</legend>
            <p>
              Berat pesanan sekitar <strong>{formatWeight(estimatedWeightKg)}</strong>. Kami sarankan{" "}
              <strong>{recommendedCourier.title}</strong>.
            </p>
            <div className="options">
              {courierOptions.map((courier) => {
                const isFull = courier.capacityKg < estimatedWeightKg;

                return (
                  <OptionCard
                    key={courier.id}
                    name="courier"
                    option={courier}
                    checked={courierId === courier.id}
                    disabled={isFull}
                    onSelect={setCourierId}
                    aside={formatRupiah(courier.fee)}
                  >
                    {isFull
                      ? `Tidak cukup, maksimal ${formatWeight(courier.capacityKg)}.`
                      : `Sampai ${formatWeight(courier.capacityKg)}. ${courier.description}`}
                  </OptionCard>
                );
              })}
            </div>
            <details>
              <summary>Cara kami menghitung berat</summary>
              <ul className="weight-list">
                {cartItems.map((item) => (
                  <li key={item.productId}>
                    <span>
                      {item.product.name}, {formatNumber(item.quantity)} {item.product.unit}
                    </span>
                    <span>{formatWeight(estimateItemWeight(item))}</span>
                  </li>
                ))}
              </ul>
              <p className="note">1 karung dihitung 25 kg, 1 ikat 0,35 kg, dan 1 buah 0,25 kg.</p>
            </details>
          </fieldset>

          <fieldset className="checkout-step">
            <legend>Cara bayar</legend>
            <div className="options">
              {paymentMethods.map((method) => (
                <OptionCard
                  key={method.id}
                  name="payment"
                  option={method}
                  checked={paymentMethod === method.id}
                  onSelect={setPaymentMethod}
                >
                  {method.description}
                </OptionCard>
              ))}
            </div>
            <p className="pay-code">
              <span>{selectedMethod.codeLabel}</span>
              <strong>{selectedMethod.code}</strong>
            </p>
          </fieldset>
        </div>

        <aside className="summary" aria-label="Ringkasan pesanan">
          <Nota
            items={cartItems.map(({ product, quantity }) => ({ ...product, quantity }))}
            fees={[
              [selectedCourier.title, selectedCourier.fee],
              ["Biaya layanan", serviceFee]
            ]}
          />
          <div className="summary-pay">
            <div className="summary-total">
              <span>Total bayar</span>
              <strong>{formatRupiah(total)}</strong>
            </div>
            {errors.form ? (
              <p className="field-error" role="alert">
                {errors.form}
              </p>
            ) : null}
            <button className="btn btn-primary btn-large btn-full" type="submit">
              Bayar sekarang
            </button>
          </div>
          <p className="note">Simulasi pembayaran, tidak ada uang yang berpindah.</p>
        </aside>
      </form>
    </main>
  );
}
