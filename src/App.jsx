import { useEffect, useMemo, useRef, useState } from "react";
import { AccessGate } from "./components/AccessGate";
import { EmptyState } from "./components/EmptyState";
import { Icon } from "./components/Icon";
import { Navbar } from "./components/Navbar";
import { CartPage } from "./pages/CartPage";
import { GovernmentDashboard } from "./pages/GovernmentDashboard";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { PasarPanganPage } from "./pages/PasarPanganPage";
import { PaymentPage } from "./pages/PaymentPage";
import { ProducerDashboard } from "./pages/ProducerDashboard";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { ProfilePage } from "./pages/ProfilePage";
import { RegisterPage } from "./pages/RegisterPage";
import { useHashRoute } from "./hooks/useHashRoute";
import {
  ensureSeedData,
  getCart,
  getCurrentUser,
  getOrders,
  getProducts,
  getTransactions,
  getUsers,
  publicUser,
  saveCurrentUser,
  setCart,
  setProducts,
  setTransactions,
  setUsers
} from "./utils/storage";

ensureSeedData();

function normalizeEmail(email) {
  return String(email || "")
    .trim()
    .toLowerCase();
}

function createProductId(name, products) {
  const base =
    String(name || "produk")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "produk";
  let id = base;
  let index = 1;

  while (products.some((product) => product.id === id)) {
    index += 1;
    id = `${base}-${index}`;
  }

  return id;
}

const pageTitles = {
  "/": "Pasar pangan Rajeg",
  "/masuk": "Masuk",
  "/daftar": "Daftar",
  "/pasar-pangan": "Pasar pangan",
  "/keranjang": "Keranjang",
  "/pembayaran": "Pembayaran",
  "/profil": "Profil",
  "/produsen": "Dashboard produsen",
  "/pemerintah": "Pantauan pangan"
};

const homeByRole = { Produsen: "/produsen", Pemerintah: "/pemerintah" };

function Toast({ flash, onClose }) {
  const message = typeof flash === "string" ? flash : flash?.message;

  return (
    <div className="toast-region" role="status">
      {message ? (
        <div className="toast" key={message}>
          <span>{message}</span>
          {flash.action ? (
            <a href={`#${flash.action.path}`} onClick={onClose}>
              {flash.action.label}
            </a>
          ) : null}
          <button type="button" onClick={onClose} aria-label="Tutup pesan">
            <Icon name="close" size={18} />
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Footer({ user }) {
  const links = [
    ["Beranda", "/"],
    ["Pasar pangan", "/pasar-pangan"],
    ["Keranjang", "/keranjang"],
    ...(user
      ? [["Profil", "/profil"]]
      : [
          ["Masuk", "/masuk"],
          ["Daftar", "/daftar"]
        ])
  ];

  return (
    <footer className="footer">
      <img
        src="./assets/sawah-footer.webp"
        alt=""
        width="2000"
        height="779"
        loading="lazy"
        decoding="async"
      />
      <div className="footer-inner">
        <div>
          <strong>Tani Padu</strong>
          <p>Pasar pangan Kecamatan Rajeg</p>
        </div>
        <nav aria-label="Tautan bawah">
          {links.map(([label, path]) => (
            <a key={path} href={`#${path}`}>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}

export default function App() {
  const { route, navigate } = useHashRoute();
  const [currentUser, setCurrentUserState] = useState(getCurrentUser);
  const [products, setProductsState] = useState(getProducts);
  const [orders] = useState(getOrders);
  const [transactionsState, setTransactionsState] = useState(getTransactions);
  const [cart, setCartState] = useState(() => {
    const storedUser = getCurrentUser();
    return storedUser ? getCart(storedUser.email) : [];
  });
  const [flash, setFlash] = useState("");

  useEffect(() => {
    setCartState(currentUser ? getCart(currentUser.email) : []);
  }, [currentUser?.email, currentUser]);

  useEffect(() => {
    if (!flash) return undefined;
    const timeout = window.setTimeout(() => setFlash(""), 5000);
    return () => window.clearTimeout(timeout);
  }, [flash]);

  const contentRef = useRef(null);
  const previousRoute = useRef(route);
  const viewedProduct = route.startsWith("/produk/")
    ? products.find((item) => item.id === decodeURIComponent(route.replace("/produk/", "")))
    : null;

  useEffect(() => {
    document.title = `${viewedProduct?.name || pageTitles[route] || "Halaman tidak ditemukan"} | Tani Padu`;
  }, [route, viewedProduct?.name]);

  // Screen readers and keyboard users start at the top of the new page, not where the old link was.
  useEffect(() => {
    if (previousRoute.current === route) return;
    previousRoute.current = route;
    setFlash((current) => (current?.action ? "" : current));
    contentRef.current?.focus({ preventScroll: true });
  }, [route]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0), [cart]);

  const persistCurrentUser = (user) => {
    const visibleUser = publicUser(user);
    saveCurrentUser(visibleUser);
    setCurrentUserState(visibleUser);
  };

  const replaceUser = (updatedUser) => {
    const users = getUsers();
    const nextUsers = users.map((user) =>
      user.email === updatedUser.email ? { ...user, ...updatedUser } : user
    );
    const storedUser = nextUsers.find((user) => user.email === updatedUser.email);

    setUsers(nextUsers);
    persistCurrentUser(storedUser);
  };

  const persistProducts = (nextProducts) => {
    setProductsState(nextProducts);
    setProducts(nextProducts);
  };

  const persistCart = (nextCart) => {
    if (!currentUser) return;
    setCartState(nextCart);
    setCart(currentUser.email, nextCart);
  };

  const persistTransactions = (nextTransactions) => {
    setTransactionsState(nextTransactions);
    setTransactions(nextTransactions);
  };

  const handleLogin = ({ email, password }) => {
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || !password) {
      return { ok: false, message: "Email dan kata sandi wajib diisi." };
    }

    const user = getUsers().find(
      (entry) => normalizeEmail(entry.email) === normalizedEmail && entry.password === password
    );

    if (!user) {
      return { ok: false, message: "Email atau kata sandi tidak sesuai." };
    }

    persistCurrentUser(user);
    setFlash("");
    return { ok: true, nextPath: homeByRole[user.role] || "/pasar-pangan" };
  };

  const handleRegister = ({ name, email, password, confirmPassword }) => {
    const normalizedEmail = normalizeEmail(email);

    if (!name.trim() || !normalizedEmail || !password || !confirmPassword) {
      return { ok: false, message: "Semua kolom wajib diisi." };
    }

    if (password.length < 6) {
      return { ok: false, message: "Kata sandi minimal 6 karakter." };
    }

    if (password !== confirmPassword) {
      return { ok: false, message: "Ulangi kata sandi belum sama." };
    }

    const users = getUsers();
    if (users.some((user) => normalizeEmail(user.email) === normalizedEmail)) {
      return { ok: false, message: "Email sudah terdaftar." };
    }

    const newUser = {
      id: `USR-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: "Konsumen",
      createdAt: new Date().toISOString()
    };

    setUsers([...users, newUser]);
    persistCurrentUser(newUser);
    return { ok: true };
  };

  const handleLogout = () => {
    saveCurrentUser(null);
    setCurrentUserState(null);
    setCartState([]);
    setFlash("Anda sudah keluar dari akun.");
    navigate("/");
  };

  const handleUpgradeToProducer = (profile) => {
    if (!currentUser) return;

    replaceUser({
      ...currentUser,
      role: "Produsen",
      producerProfile: {
        ...profile,
        verifiedAt: new Date().toISOString()
      }
    });
  };

  const handleUpgradeToGovernment = (profile) => {
    if (!currentUser) return;

    replaceUser({
      ...currentUser,
      role: "Pemerintah",
      governmentProfile: {
        ...profile,
        verifiedAt: new Date().toISOString()
      }
    });
  };

  const handleUpdateProfile = (profile) => {
    if (!currentUser) return;

    replaceUser({
      ...currentUser,
      name: profile.name.trim(),
      deliveryProfile: {
        receiverName: profile.receiverName.trim(),
        phone: profile.phone.trim(),
        address: profile.address.trim(),
        updatedAt: new Date().toISOString()
      }
    });
  };

  const addToCart = (productId, quantity = 1) => {
    if (!currentUser) {
      setFlash("Masuk dulu untuk mulai mengisi keranjang.");
      navigate("/masuk");
      return false;
    }

    const product = products.find((item) => item.id === productId);
    if (!product || Number(product.stock) <= 0) {
      setFlash("Stok produk ini sedang habis.");
      return false;
    }

    const requestedQuantity = Math.max(1, Number(quantity) || 1);
    const existingItem = cart.find((item) => item.productId === productId);
    const nextQuantity = Math.min(Number(product.stock), (existingItem?.quantity || 0) + requestedQuantity);
    const nextCart = existingItem
      ? cart.map((item) => (item.productId === productId ? { ...item, quantity: nextQuantity } : item))
      : [...cart, { productId, quantity: nextQuantity }];

    persistCart(nextCart);
    setFlash({
      message: `${product.name} masuk ke keranjang.`,
      action: {
        label: "Lihat keranjang",
        path: "/keranjang"
      }
    });
    return true;
  };

  const updateCartQuantity = (productId, quantity) => {
    const product = products.find((item) => item.id === productId);
    if (!product) return;

    const nextQuantity = Math.min(Math.max(1, Number(quantity) || 1), Math.max(product.stock, 1));
    persistCart(
      cart.map((item) => (item.productId === productId ? { ...item, quantity: nextQuantity } : item))
    );
  };

  const removeCartItem = (productId) => {
    persistCart(cart.filter((item) => item.productId !== productId));
  };

  const checkout = (checkoutMetadata = {}) => {
    if (!currentUser) {
      return { ok: false, message: "Silakan masuk untuk melakukan checkout." };
    }

    if (!cart.length) {
      return { ok: false, message: "Keranjang masih kosong." };
    }

    const cartItems = cart
      .map((item) => {
        const product = products.find((entry) => entry.id === item.productId);
        return product ? { ...item, product } : null;
      })
      .filter(Boolean);

    const stockProblem = cartItems.find((item) => item.quantity > item.product.stock);
    if (stockProblem) {
      return {
        ok: false,
        message: `Stok ${stockProblem.product.name} tidak cukup untuk jumlah yang dipilih.`
      };
    }

    const productTotal = cartItems.reduce((sum, item) => sum + item.quantity * item.product.price, 0);
    const transaction = {
      id: `TPD-${Date.now()}`,
      customerEmail: currentUser.email,
      customerName: currentUser.name,
      createdAt: new Date().toISOString(),
      status: "Pembayaran Dicatat",
      items: cartItems.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        producerEmail: item.product.ownerEmail,
        producerName: item.product.producer,
        quantity: item.quantity,
        unit: item.product.unit,
        price: item.product.price
      })),
      productTotal,
      delivery: checkoutMetadata.delivery || null,
      payment: checkoutMetadata.payment || null,
      total: checkoutMetadata.payment?.paidTotal || productTotal
    };

    const nextProducts = products.map((product) => {
      const cartItem = cartItems.find((item) => item.productId === product.id);
      if (!cartItem) return product;

      return {
        ...product,
        stock: Math.max(0, Number(product.stock) - Number(cartItem.quantity))
      };
    });
    const nextTransactions = [...transactionsState, transaction];

    persistProducts(nextProducts);
    persistTransactions(nextTransactions);
    persistCart([]);

    return { ok: true, transaction };
  };

  const saveProducerProduct = (payload, editingId) => {
    if (!currentUser) return;

    if (editingId) {
      const nextProducts = products.map((product) =>
        product.id === editingId && product.ownerEmail === currentUser.email
          ? {
              ...product,
              ...payload,
              updatedAt: new Date().toISOString()
            }
          : product
      );
      persistProducts(nextProducts);
      return;
    }

    const newProduct = {
      id: createProductId(payload.name, products),
      ...payload,
      description: payload.description || "Produk hasil panen lokal yang ditambahkan oleh produsen.",
      createdAt: new Date().toISOString()
    };

    persistProducts([newProduct, ...products]);
  };

  const deleteProducerProduct = (productId) => {
    if (!currentUser) return;
    persistProducts(
      products.filter((product) => !(product.id === productId && product.ownerEmail === currentUser.email))
    );
    persistCart(cart.filter((item) => item.productId !== productId));
  };

  const cartActions = {
    cart,
    onAddToCart: addToCart,
    onUpdateCart: updateCartQuantity,
    onRemoveCartItem: removeCartItem
  };

  const page = (() => {
    if (route === "/") return <LandingPage user={currentUser} products={products} {...cartActions} />;
    if (route === "/masuk") return <LoginPage onLogin={handleLogin} navigate={navigate} />;
    if (route === "/daftar") return <RegisterPage onRegister={handleRegister} navigate={navigate} />;
    if (route === "/pasar-pangan") return <PasarPanganPage products={products} {...cartActions} />;
    if (route.startsWith("/produk/")) {
      return <ProductDetailPage key={route} product={viewedProduct} cart={cart} onAddToCart={addToCart} />;
    }
    if (route === "/keranjang") {
      return <CartPage user={currentUser} products={products} {...cartActions} />;
    }
    if (route === "/pembayaran") {
      return <PaymentPage user={currentUser} cart={cart} products={products} onCheckout={checkout} />;
    }
    if (route === "/profil") {
      return (
        <ProfilePage
          key={currentUser?.email}
          user={currentUser}
          onUpdateProfile={handleUpdateProfile}
          onUpgradeToProducer={handleUpgradeToProducer}
          onUpgradeToGovernment={handleUpgradeToGovernment}
          onLogout={handleLogout}
          onNotify={setFlash}
        />
      );
    }
    if (route === "/produsen") {
      return (
        <AccessGate user={currentUser} allowedRole="Produsen">
          <ProducerDashboard
            user={currentUser}
            products={products}
            orders={orders}
            transactions={transactionsState}
            onSaveProduct={saveProducerProduct}
            onDeleteProduct={deleteProducerProduct}
            onNotify={setFlash}
          />
        </AccessGate>
      );
    }
    if (route === "/pemerintah") {
      return (
        <AccessGate user={currentUser} allowedRole="Pemerintah">
          <GovernmentDashboard />
        </AccessGate>
      );
    }

    return (
      <main className="page narrow">
        <EmptyState
          picture="caping"
          title="Halaman tidak ditemukan"
          action={{ label: "Ke beranda", path: "/" }}
        >
          Alamat yang Anda buka tidak ada di Tani Padu.
        </EmptyState>
      </main>
    );
  })();

  return (
    <div className={`app ${route === "/pembayaran" ? "is-checkout" : ""}`}>
      <Navbar user={currentUser} cartCount={cartCount} route={route} />
      <div className="content" ref={contentRef} tabIndex={-1}>
        {page}
      </div>
      <Footer user={currentUser} />
      <Toast flash={flash} onClose={() => setFlash("")} />
    </div>
  );
}
