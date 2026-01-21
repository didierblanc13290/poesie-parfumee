(() => {
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  // Mobile nav
  const burger = $("#hamburger");
  const mobile = $("#mobileNav");
  if (burger && mobile) {
    burger.addEventListener("click", () => {
      const open = !mobile.hasAttribute("hidden");
      if (open) mobile.setAttribute("hidden", "");
      else mobile.removeAttribute("hidden");
      burger.setAttribute("aria-expanded", String(!open));
    });
    $$(".m-link", mobile).forEach((a) => a.addEventListener("click", () => {
      mobile.setAttribute("hidden", "");
      burger.setAttribute("aria-expanded", "false");
    }));
  }

  // Year
  document.querySelectorAll("[data-year]").forEach((el)=>{
    el.textContent = String(new Date().getFullYear());
  });

  // Cart (demo)
  const cart = $("#cart");
  const openCart = $("#openCart");
  const closeCart = $("#closeCart");
  const backdrop = $("#cartBackdrop");
  const cartItems = $("#cartItems");
  const cartTotal = $("#cartTotal");
  const cartCount = $("[data-cart-count]");

  const state = { items: [] }; // {sku, name, price, qty, img}
  const money = (n) => `${Math.round(n)} €`;

  const render = () => {
    if (!cartItems) return;
    if (state.items.length === 0) {
      cartItems.innerHTML = '<p class="muted">Votre panier est vide.</p>';
      cartTotal.textContent = "0 €";
      if (cartCount) cartCount.textContent = "0";
      return;
    }

    const total = state.items.reduce((acc, it) => acc + it.price * it.qty, 0);
    cartTotal.textContent = money(total);
    if (cartCount) cartCount.textContent = String(state.items.reduce((acc, it) => acc + it.qty, 0));

    cartItems.innerHTML = "";
    state.items.forEach((it) => {
      const el = document.createElement("div");
      el.className = "item";
      el.innerHTML = `
        <img src="${it.img}" alt="${it.name}">
        <div class="meta">
          <strong>${it.name}</strong>
          <small>${money(it.price)} • Réf. ${it.sku}</small>
        </div>
        <div class="qty" aria-label="Quantité">
          <button type="button" data-dec aria-label="Retirer">−</button>
          <strong>${it.qty}</strong>
          <button type="button" data-inc aria-label="Ajouter">+</button>
        </div>
      `;
      el.querySelector("[data-inc]").addEventListener("click", () => {
        it.qty += 1;
        render();
      });
      el.querySelector("[data-dec]").addEventListener("click", () => {
        it.qty -= 1;
        if (it.qty <= 0) state.items = state.items.filter(x => x.sku !== it.sku);
        render();
      });
      cartItems.appendChild(el);
    });
  };

  const setCartOpen = (open) => {
    if (!cart) return;
    cart.setAttribute("aria-hidden", open ? "false" : "true");
  };

  openCart?.addEventListener("click", () => setCartOpen(true));
  closeCart?.addEventListener("click", () => setCartOpen(false));
  backdrop?.addEventListener("click", () => setCartOpen(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setCartOpen(false);
  });

  // Add to cart
  $$("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest("[data-sku]");
      if (!card) return;
      const sku = card.getAttribute("data-sku");
      const name = card.getAttribute("data-name");
      const price = Number(card.getAttribute("data-price") || "0");
      const img = card.querySelector("img")?.getAttribute("src") || "https://poesie-parfumee.fr/wp-content/uploads/Ondine-50mL-carre.webp";

      const existing = state.items.find((x) => x.sku === sku);
      if (existing) existing.qty += 1;
      else state.items.push({ sku, name, price, qty: 1, img });

      render();
      setCartOpen(true);
    });
  });

  render();
})();