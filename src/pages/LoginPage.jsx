import { useState } from "react";
import { Field, focusFirstError } from "../components/Field";
import { Icon } from "../components/Icon";
import { Caping, Produce } from "../components/Produce";

const demoAccounts = [
  {
    role: "Konsumen",
    email: "konsumen@tanipadu.id",
    detail: "Belanja dan bayar pesanan",
    picture: "keranjang"
  },
  {
    role: "Produsen",
    email: "produsen@tanipadu.id",
    detail: "Kelola produk, harga, dan stok",
    picture: "caping"
  },
  {
    role: "Pemerintah",
    email: "pemerintah@tanipadu.id",
    detail: "Pantau harga dan stok pangan",
    picture: "beras"
  }
];

export function LoginPage({ onLogin, navigate }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});

  const login = (credentials) => {
    const result = onLogin(credentials);
    if (result.ok) navigate(result.nextPath);
    return result;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const nextErrors = {
      email: form.email.trim() ? "" : "Isi email Anda.",
      password: form.password ? "" : "Isi kata sandi Anda."
    };

    if (!nextErrors.email && !nextErrors.password) {
      const result = login(form);
      if (result.ok) return;
      nextErrors.password = result.message;
    }

    setErrors(nextErrors);
    focusFirstError(formElement);
  };

  const update = (field) => (event) => {
    setForm((value) => ({ ...value, [field]: event.target.value }));
    setErrors({});
  };

  return (
    <main className="page auth">
      <section>
        <h1>Masuk ke Tani Padu</h1>
        <form className="form" onSubmit={handleSubmit} noValidate>
          <Field
            label="Email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={update("email")}
            error={errors.email}
          />
          <Field
            label="Kata sandi"
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={update("password")}
            error={errors.password}
          />
          <button className="btn btn-primary btn-large btn-full" type="submit">
            Masuk
          </button>
        </form>
        <p>
          Belum punya akun? <a href="#/daftar">Daftar di sini</a>
        </p>
      </section>

      <section className="demo">
        <h2>Coba dengan akun demo</h2>
        <p>Pilih peran untuk langsung masuk, tanpa mengetik kata sandi.</p>
        <ul>
          {demoAccounts.map((account) => (
            <li key={account.role}>
              <button type="button" onClick={() => login({ email: account.email, password: "demo123" })}>
                {account.picture === "caping" ? (
                  <Caping size={52} />
                ) : (
                  <Produce name={account.picture} size={52} />
                )}
                <span>
                  <strong>{account.role}</strong>
                  <small>{account.detail}</small>
                </span>
                <Icon name="next" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
