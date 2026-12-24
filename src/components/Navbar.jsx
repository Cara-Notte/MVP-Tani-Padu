import { Icon } from "./Icon";
import { Caping } from "./Produce";

const dashboards = {
  Produsen: { label: "Dashboard", path: "/produsen", icon: "sprout" },
  Pemerintah: { label: "Pantauan", path: "/pemerintah", icon: "chart" }
};

function isActive(route, path) {
  if (path === "/pasar-pangan" && route.startsWith("/produk/")) return true;
  if (path === "/keranjang" && route === "/pembayaran") return true;
  if (path === "/masuk" && route === "/daftar") return true;
  return route === path;
}

function NavLink({ item, route, className = "", children }) {
  return (
    <a
      className={className}
      href={`#${item.path}`}
      aria-current={isActive(route, item.path) ? "page" : undefined}
      aria-label={item.count ? `${item.label}, ${item.count} item` : undefined}
    >
      {children}
    </a>
  );
}

function CartIcon({ count, size }) {
  return (
    <span className="cart-icon">
      <Icon name="cart" size={size} />
      {count ? (
        <span className="cart-count" key={count}>
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </span>
  );
}

export function Navbar({ user, cartCount, route }) {
  const dashboard = dashboards[user?.role];
  const market = { label: "Pasar", path: "/pasar-pangan", icon: "market" };
  const cart = { label: "Keranjang", path: "/keranjang", icon: "cart", count: cartCount };
  const account = user
    ? { label: "Profil", path: "/profil", icon: "user" }
    : { label: "Masuk", path: "/masuk", icon: "user" };
  const tabs = [{ label: "Beranda", path: "/", icon: "home" }, market, cart, dashboard, account].filter(
    Boolean
  );

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#/" aria-label="Tani Padu, beranda">
            <Caping size={40} />
            Tani Padu
          </a>
          <nav className="topnav" aria-label="Navigasi utama">
            <NavLink item={market} route={route}>
              Pasar pangan
            </NavLink>
            {dashboard ? (
              <NavLink item={dashboard} route={route}>
                {user.role === "Produsen" ? "Dashboard produsen" : "Pantauan pangan"}
              </NavLink>
            ) : null}
            <span className="topnav-gap" />
            <NavLink item={cart} route={route}>
              <CartIcon count={cartCount} />
              Keranjang
            </NavLink>
            <NavLink item={account} route={route}>
              {user ? <Icon name="user" /> : null}
              <span className={`topnav-name ${user ? "is-user" : ""}`}>{user ? user.name : "Masuk"}</span>
            </NavLink>
            {user ? null : (
              <a className="btn btn-primary" href="#/daftar">
                Daftar
              </a>
            )}
          </nav>
        </div>
      </header>

      <nav className="tabbar" aria-label="Navigasi utama">
        {tabs.map((item) => (
          <NavLink key={item.path} item={item} route={route}>
            {item.icon === "cart" ? (
              <CartIcon count={cartCount} size={23} />
            ) : (
              <Icon name={item.icon} size={23} />
            )}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}
