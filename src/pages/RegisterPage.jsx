import { useState } from "react";
import { Field, focusFirstError } from "../components/Field";

export function RegisterPage({ onRegister, navigate }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});

  const handleSubmit = (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const nextErrors = {};

    if (!form.name.trim()) nextErrors.name = "Isi nama Anda.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
      nextErrors.email = "Tulis email lengkap, contoh: nama@email.com.";
    if (form.password.length < 6) nextErrors.password = "Kata sandi minimal 6 karakter.";
    if (!form.confirmPassword || form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = "Kata sandi belum sama.";
    }

    if (!Object.keys(nextErrors).length) {
      const result = onRegister(form);
      if (result.ok) {
        navigate("/pasar-pangan");
        return;
      }
      nextErrors.email = result.message;
    }

    setErrors(nextErrors);
    focusFirstError(formElement);
  };

  const bind = (field) => ({
    value: form[field],
    error: errors[field],
    onChange: (event) => {
      setForm((value) => ({ ...value, [field]: event.target.value }));
      setErrors((value) => ({ ...value, [field]: "" }));
    }
  });

  return (
    <main className="page narrow-form">
      <h1>Buat akun</h1>
      <p className="lead">
        Akun baru terdaftar sebagai Konsumen. Petani dan petugas pemerintah bisa mengajukan jenis akunnya dari
        halaman profil.
      </p>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <Field label="Nama lengkap" autoComplete="name" {...bind("name")} />
        <Field label="Email" type="email" autoComplete="email" {...bind("email")} />
        <Field
          label="Kata sandi"
          hint="Minimal 6 karakter."
          type="password"
          autoComplete="new-password"
          {...bind("password")}
        />
        <Field
          label="Ulangi kata sandi"
          type="password"
          autoComplete="new-password"
          {...bind("confirmPassword")}
        />
        <button className="btn btn-primary btn-large btn-full" type="submit">
          Daftar
        </button>
      </form>
      <p>
        Sudah punya akun? <a href="#/masuk">Masuk</a>
      </p>
    </main>
  );
}
