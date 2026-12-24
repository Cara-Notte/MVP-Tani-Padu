import { Caping, Produce, produceFor } from "../components/Produce";
import { ProductCard } from "../components/ProductCard";
import { StatusBadge } from "../components/StatusBadge";
import { formatNumber } from "../utils/formatters";
import { casualName, stockVariant } from "../utils/market";
import { getFoodStocks } from "../utils/storage";

const today = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long" });
const unitsPerPicture = 50;

const farmerActions = {
  guest: { label: "Daftar akun", path: "/daftar" },
  Konsumen: { label: "Ajukan akun produsen", path: "/profil" },
  Produsen: { label: "Buka dashboard", path: "/produsen" }
};

const officialActions = {
  guest: { label: "Masuk sebagai petugas", path: "/masuk" },
  Konsumen: { label: "Ajukan akun pemerintah", path: "/profil" },
  Pemerintah: { label: "Buka pantauan", path: "/pemerintah" }
};

function RoleLink({ action }) {
  return action ? (
    <a className="btn btn-ink" href={`#${action.path}`}>
      {action.label}
    </a>
  ) : null;
}

function growersFrom(products) {
  const growers = new Map();
  for (const product of products) {
    const entry = growers.get(product.producer) || {
      name: product.producer,
      location: product.location,
      crops: []
    };
    entry.crops.push(product.name);
    growers.set(product.producer, entry);
  }
  return [...growers.values()].slice(0, 6);
}

function Granary() {
  return (
    <ul className="granary">
      {getFoodStocks().map((item) => {
        const picture = produceFor(item.commodity);
        const count = Math.min(9, Math.max(1, Math.round(item.stock / unitsPerPicture)));
        return (
          <li key={item.id}>
            <span className="granary-name">
              <strong>{item.commodity}</strong>
              <small>
                {formatNumber(item.stock)} {item.unit}
              </small>
            </span>
            <span className="granary-sacks" aria-hidden="true">
              {Array.from({ length: count }, (_, index) => (
                <Produce key={index} name={picture} size={28} />
              ))}
            </span>
            <StatusBadge variant={stockVariant(item.status)}>{item.status}</StatusBadge>
          </li>
        );
      })}
    </ul>
  );
}

export function LandingPage({ user, products, cart, ...cartActions }) {
  const role = user?.role || "guest";

  return (
    <main className="home">
      <section className="hero">
        <h1 className="sr-only">Tani Padu, pasar pangan Rajeg</h1>
        <picture>
          <source
            media="(max-width: 560px) and (max-aspect-ratio: 4/5)"
            srcSet="./assets/petani-ladang-hero-mobile.webp"
          />
          <img
            src="./assets/petani-ladang-hero.webp"
            alt="Petani bercaping di sawah, di depan spanduk Tani Padu yang terikat pada dua tiang bambu"
            width="2200"
            height="1238"
          />
        </picture>
        <div className="hero-copy">
          <p>Belanja langsung dari petani di desa sekitar Anda.</p>
          <div className="actions">
            <a className="btn btn-corn btn-large" href="#/pasar-pangan">
              Mulai belanja
            </a>
            {user ? null : (
              <a className="btn btn-white btn-large" href="#/masuk">
                Masuk akun
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="wrap home-section">
        <div className="section-head">
          <h2>Di lapak hari ini</h2>
          <p>{today.format(new Date())}</p>
        </div>
        {products.length ? null : (
          <p className="lead">Lapak masih kosong. Petani sedang menyiapkan panen berikutnya.</p>
        )}
        <ul className="product-grid product-grid-large">
          {products.slice(0, 6).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              quantity={cart.find((item) => item.productId === product.id)?.quantity}
              {...cartActions}
            />
          ))}
        </ul>
        {products.length > 6 ? (
          <a className="btn btn-secondary btn-large see-all" href="#/pasar-pangan">
            Lihat semua {formatNumber(products.length)} produk
          </a>
        ) : null}
      </section>

      {products.length ? (
        <section className="growers">
          <div className="wrap">
            <h2>Yang menanam untuk Anda</h2>
            <ul>
              {growersFrom(products).map((grower) => (
                <li key={grower.name}>
                  <Produce name={produceFor(...grower.crops)} size={92} />
                  <div>
                    <h3>{grower.name}</h3>
                    <p>
                      Menanam {grower.crops.slice(0, 3).map(casualName).join(", ")} di {grower.location}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="wrap home-section roles">
        <div className="role-farmer">
          <Caping size={132} />
          <h2>Anda petani? Buka lapak di sini</h2>
          <p>
            Pasang foto, harga, dan stok panen Anda sendiri. Pesanan yang masuk dan stok yang menipis
            terkumpul di satu halaman.
          </p>
          <RoleLink action={farmerActions[role]} />
        </div>
        <div className="role-official">
          <h2>Isi lumbung Rajeg</h2>
          <p className="note">Satu gambar mewakili 50 kg atau 50 ikat. Data simulasi.</p>
          <Granary />
          <RoleLink action={officialActions[role]} />
        </div>
      </section>
    </main>
  );
}
