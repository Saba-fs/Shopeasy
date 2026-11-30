if (!window.bootstrap) {
    document.querySelectorAll(".navbar-toggler").forEach(toggler => {
        toggler.addEventListener("click", () => {
            const target = document.querySelector(toggler.dataset.bsTarget);
            if (!target) return;
            target.classList.toggle("show");
            toggler.setAttribute("aria-expanded", String(target.classList.contains("show")));
        });
    });
}

function getCart() {
    try {
        return JSON.parse(localStorage.getItem("shopease_cart")) || [];
    } catch {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem("shopease_cart", JSON.stringify(cart));
}

function updateCartCount() {
    const cartCount = document.getElementById("cartCount");
    if (!cartCount) return;
    const count = getCart().reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = count;
}

function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value;
    return element.innerHTML;
}

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
    }).format(amount);
}

function renderCart() {
    const container = document.getElementById("cartContainer");
    const summary = document.getElementById("cartSummary");
    const emptyState = document.getElementById("emptyCart");
    const cart = getCart();

    updateCartCount();

    if (!cart.length) {
        container.innerHTML = "";
        summary.classList.add("d-none");
        emptyState.classList.remove("d-none");
        return;
    }

    emptyState.classList.add("d-none");
    summary.classList.remove("d-none");

    container.innerHTML = cart.map(item => `
        <div class="cart-row d-flex align-items-center gap-3 py-3" data-cart-id="${item.id}">
            <img class="cart-product-image" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}">
            <div class="grow">
                <h6 class="mb-1">${escapeHtml(item.title)}</h6>
                <p class="text-secondary mb-0">${formatCurrency(item.price)}</p>
            </div>
            <div class="quantity-control">
                <button type="button" class="decrease" aria-label="Decrease quantity">&minus;</button>
                <span>${item.quantity}</span>
                <button type="button" class="increase" aria-label="Increase quantity">&plus;</button>
            </div>
            <p class="fw-bold mb-0 text-nowrap">${formatCurrency(item.price * item.quantity)}</p>
            <button type="button" class="btn btn-link text-danger remove-item" aria-label="Remove ${escapeHtml(item.title)}">
                Remove
            </button>
        </div>`).join("");

    const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
    document.getElementById("cartSubtotal").textContent = formatCurrency(subtotal);
    document.getElementById("cartTotal").textContent = formatCurrency(subtotal);

    container.querySelectorAll(".cart-row").forEach(row => {
        const id = Number(row.dataset.cartId);

        row.querySelector(".increase").addEventListener("click", () => changeQuantity(id, 1));
        row.querySelector(".decrease").addEventListener("click", () => changeQuantity(id, -1));
        row.querySelector(".remove-item").addEventListener("click", () => removeItem(id));
    });
}

function changeQuantity(id, change) {
    const cart = getCart();
    const item = cart.find(entry => entry.id === id);
    if (!item) return;

    item.quantity += change;
    if (item.quantity <= 0) {
        removeItem(id);
        return;
    }

    saveCart(cart);
    renderCart();
}

function removeItem(id) {
    const cart = getCart().filter(item => item.id !== id);
    saveCart(cart);
    renderCart();
}

document.getElementById("clearCart")?.addEventListener("click", () => {
    saveCart([]);
    renderCart();
});

document.getElementById("checkoutButton")?.addEventListener("click", () => {
    const cart = getCart();
    if (!cart.length) return;

    saveCart([]);
    renderCart();
    const status = document.getElementById("checkoutStatus");
    status.textContent = "Thank you! Your order has been placed.";
    status.classList.remove("d-none");
});

updateCartCount();
renderCart();