import { useState } from "react";
import { Dialog } from "../components/Dialog";
import { EmptyState } from "../components/EmptyState";
import { Field, focusFirstError } from "../components/Field";
import { Icon } from "../components/Icon";
import { StatusBadge } from "../components/StatusBadge";
import { formatDate } from "../utils/formatters";

const upgrades = {
  produsen: {
    title: "Ajukan akun produsen",
    submit: "Aktifkan akun produsen",
    done: "Akun Anda sekarang akun Produsen.",
    fields: [
      { name: "businessName", label: "Nama kelompok atau usaha tani" },
      { name: "region", label: "Desa atau wilayah" },
      { name: "commodity", label: "Komoditas utama", hint: "Contoh: beras dan cabai." },
      { name: "contact", label: "Nomor kontak", type: "tel" },
      {
        name: "documentName",
        label: "Dokumen verifikasi",
        hint: "Berkas contoh boleh. Hanya namanya yang dicatat.",
        type: "file"
      }
    ]
  },
  pemerintah: {
    title: "Ajukan akun pemerintah",
    submit: "Aktifkan akun pemerintah",
    done: "Akun Anda sekarang akun Pemerintah.",
    fields: [
      { name: "institution", label: "Nama instansi" },
      { name: "position", label: "Jabatan" },
      { name: "assignmentRegion", label: "Wilayah tugas" },
      { name: "officialEmail", label: "Email instansi", type: "email" },
      {
        name: "documentName",
        label: "Surat tugas",
        hint: "Berkas contoh boleh. Hanya namanya yang dicatat.",
        type: "file"
      }
    ]
  }
};

function UpgradeDialog({ upgrade, onClose, onSubmit }) {
  const [form, setForm] = useState(() => Object.fromEntries(upgrade.fields.map((field) => [field.name, ""])));
  const [errors, setErrors] = useState({});

  const handleSubmit = (event) => {
    event.preventDefault();
    const missing = upgrade.fields.filter((field) => !form[field.name].trim());

    if (missing.length) {
      setErrors(
        Object.fromEntries(
          missing.map((field) => [
            field.name,
            field.type === "file" ? "Pilih satu berkas." : "Bagian ini perlu diisi."
          ])
        )
      );
      focusFirstError(event.currentTarget);
      return;
    }

    onSubmit(form);
  };

  return (
    <Dialog title={upgrade.title} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit} noValidate>
        {upgrade.fields.map(({ name, type = "text", ...field }) => (
          <Field
            key={name}
            {...field}
            type={type}
            error={errors[name]}
            value={type === "file" ? undefined : form[name]}
            onChange={(event) => {
              const value = type === "file" ? event.target.files?.[0]?.name || "" : event.target.value;
              setForm((current) => ({ ...current, [name]: value }));
              setErrors((current) => ({ ...current, [name]: "" }));
            }}
          />
        ))}
        <button className="btn btn-primary btn-large btn-full" type="submit">
          {upgrade.submit}
        </button>
      </form>
    </Dialog>
  );
}

function RolePanel({ user, onUpgrade }) {
  if (user.role === "Produsen") {
    const profile = user.producerProfile || {};
    return (
      <section className="panel">
        <h2>{profile.businessName || user.name}</h2>
        <p>
          Akun produsen untuk {profile.region || "wilayah Rajeg"}. Aktif sejak{" "}
          {formatDate(profile.verifiedAt)}.
        </p>
        <a className="btn btn-secondary" href="#/produsen">
          Buka dashboard
        </a>
      </section>
    );
  }

  if (user.role === "Pemerintah") {
    const profile = user.governmentProfile || {};
    return (
      <section className="panel">
        <h2>{profile.institution || "Akun pemerintah"}</h2>
        <p>
          Akun petugas untuk {profile.assignmentRegion || "wilayah tugas"}. Aktif sejak{" "}
          {formatDate(profile.verifiedAt)}.
        </p>
        <a className="btn btn-secondary" href="#/pemerintah">
          Buka pantauan
        </a>
      </section>
    );
  }

  return (
    <section className="panel">
      <h2>Petani atau petugas pemerintah?</h2>
      <p>Ajukan jenis akun lain untuk menjual hasil panen atau memantau pangan.</p>
      <div className="actions">
        <button type="button" className="btn btn-secondary" onClick={() => onUpgrade("produsen")}>
          Akun produsen
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => onUpgrade("pemerintah")}>
          Akun pemerintah
        </button>
      </div>
    </section>
  );
}

export function ProfilePage({
  user,
  onUpdateProfile,
  onUpgradeToProducer,
  onUpgradeToGovernment,
  onLogout,
  onNotify
}) {
  const [dialog, setDialog] = useState("");
  const [form, setForm] = useState({
    name: user?.name || "",
    receiverName: user?.deliveryProfile?.receiverName || user?.name || "",
    phone: user?.deliveryProfile?.phone || "",
    address: user?.deliveryProfile?.address || ""
  });
  const [errors, setErrors] = useState({});

  if (!user) {
    return (
      <main className="page narrow">
        <EmptyState title="Masuk untuk melihat profil" action={{ label: "Masuk akun", path: "/masuk" }}>
          Data pengantaran dan jenis akun Anda ada di sini.
        </EmptyState>
      </main>
    );
  }

  const bind = (field) => ({
    value: form[field],
    error: errors[field],
    onChange: (event) => {
      setForm((value) => ({ ...value, [field]: event.target.value }));
      setErrors((value) => ({ ...value, [field]: "" }));
    }
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    const missing = Object.keys(form).filter((field) => !form[field].trim());

    if (missing.length) {
      setErrors(Object.fromEntries(missing.map((field) => [field, "Bagian ini perlu diisi."])));
      focusFirstError(event.currentTarget);
      return;
    }

    onUpdateProfile(form);
    onNotify("Data profil tersimpan.");
  };

  const handleUpgrade = (profile) => {
    if (dialog === "produsen") onUpgradeToProducer(profile);
    else onUpgradeToGovernment(profile);
    onNotify(upgrades[dialog].done);
    setDialog("");
  };

  return (
    <main className="page">
      <div className="profile-head">
        <div>
          <h1>{user.name}</h1>
          <p>
            {user.email} <StatusBadge>{user.role}</StatusBadge>
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => setDialog("logout")}>
          <Icon name="logout" size={18} />
          Keluar
        </button>
      </div>

      <div className="split">
        <section>
          <h2>Data pengantaran</h2>
          <p className="lead">Dipakai otomatis setiap kali Anda membayar pesanan.</p>
          <form className="form" onSubmit={handleSubmit} noValidate>
            <Field label="Nama lengkap" autoComplete="name" {...bind("name")} />
            <div className="form-pair">
              <Field label="Nama penerima" {...bind("receiverName")} />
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
            <button className="btn btn-primary" type="submit">
              Simpan data
            </button>
          </form>
        </section>
        <RolePanel user={user} onUpgrade={setDialog} />
      </div>

      {upgrades[dialog] ? (
        <UpgradeDialog
          key={dialog}
          upgrade={upgrades[dialog]}
          onClose={() => setDialog("")}
          onSubmit={handleUpgrade}
        />
      ) : null}

      {dialog === "logout" ? (
        <Dialog title="Keluar dari akun?" size="small" onClose={() => setDialog("")}>
          <p>Isi keranjang tetap tersimpan sampai Anda masuk lagi.</p>
          <div className="actions actions-end">
            <button type="button" className="btn btn-secondary" onClick={() => setDialog("")}>
              Batal
            </button>
            <button type="button" className="btn btn-primary" onClick={onLogout}>
              Keluar
            </button>
          </div>
        </Dialog>
      ) : null}
    </main>
  );
}
