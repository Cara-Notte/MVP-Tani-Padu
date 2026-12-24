import { EmptyState } from "./EmptyState";

export function AccessGate({ user, allowedRole, children }) {
  if (!user) {
    return (
      <main className="page narrow">
        <EmptyState picture="caping" title="Masuk dulu, ya" action={{ label: "Masuk akun", path: "/masuk" }}>
          Halaman ini hanya bisa dibuka setelah Anda masuk.
        </EmptyState>
      </main>
    );
  }

  if (user.role !== allowedRole) {
    return (
      <main className="page narrow">
        <EmptyState
          picture="caping"
          title={`Halaman ini untuk akun ${allowedRole}`}
          action={{ label: "Buka profil", path: "/profil" }}
        >
          Akun Anda terdaftar sebagai {user.role}. Pengajuan jenis akun lain ada di halaman profil.
        </EmptyState>
      </main>
    );
  }

  return children;
}
