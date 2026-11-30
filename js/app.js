const productContainer = document.getElementById("productContainer");
const categoryContainer = document.getElementById("categoryContainer");
const searchInput = document.getElementById("productSearch");
const clearFiltersButton = document.getElementById("clearFilters");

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

let allProducts = [];
let activeCategory = "all";
let searchTerm = "";

const fallbackProducts = [
    { id: 101, title: "Classic Everyday Backpack", price: 49.95, category: "women's clothing", image: "https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg" },
    { id: 102, title: "Premium Cotton T-Shirt", price: 22.30, category: "men's clothing", image: "https://fakestoreapi.com/img/71-3HjGNDUL._AC_SY879_.jpg" },
    { id: 103, title: "Gold Accent Bracelet", price: 16.99, category: "jewelery", image: "https://fakestoreapi.com/img/71pWzhdJNwL._AC_UL640_QL65_ML3_.jpg" },
    { id: 104, title: "Portable Power Station", price: 64.00, category: "electronics", image: "https://fakestoreapi.com/img/61IBBVJvSDL._AC_SY879_.jpg" }
];

function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value;
    return element.innerHTML;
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

function addToCart(product) {
    const cart = getCart();
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }

    saveCart(cart);
    updateCartCount();
}

async function fetchProducts() {
    productContainer.innerHTML = `
        <div class="col-12 text-center py-5">
            <div class="spinner-border" role="status"><span class="visually-hidden">Loading</span></div>
        </div>`;

    try {
        const response = await fetch("https://fakestoreapi.com/products");
        if (!response.ok) throw new Error("Failed to fetch products");
        allProducts = await response.json();
    } catch (error) {
        console.warn("Using local product fallback:", error);
        allProducts = fallbackProducts;
    }

    renderCategories();
    renderProducts();
}

function renderCategories() {
    const categories = [...new Set(allProducts.map(product => product.category))];
    categoryContainer.innerHTML = `
        <button class="category-button active" data-category="all" type="button">All products</button>
        ${categories.map(category => `
            <button class="category-button" data-category="${escapeHtml(category)}" type="button">
                ${escapeHtml(category)}
            </button>`).join("")}`;

    categoryContainer.querySelectorAll(".category-button").forEach(button => {
        button.addEventListener("click", () => {
            activeCategory = button.dataset.category;
            categoryContainer.querySelectorAll(".category-button").forEach(item => item.classList.remove("active"));
            button.classList.add("active");
            clearFiltersButton.classList.toggle("d-none", activeCategory === "all" && !searchTerm);
            renderProducts();
        });
    });
}

function renderProducts() {
    const filteredProducts = allProducts.filter(product => {
        const matchesCategory = activeCategory === "all" || product.category === activeCategory;
        const matchesSearch = product.title.toLowerCase().includes(searchTerm);
        return matchesCategory && matchesSearch;
    });

    if (filteredProducts.length === 0) {
        productContainer.innerHTML = `
            <div class="col-12 text-center py-5">
                <h4>No products found</h4>
                <p class="text-secondary">Try another category or search term.</p>
            </div>`;
        return;
    }

    productContainer.innerHTML = filteredProducts.map(product => `
        <div class="col-12 col-sm-6 col-lg-3">
            <article class="card h-100 product-card shadow-sm">
                <div class="product-image-wrap">
                    <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}" loading="lazy">
                </div>
                <div class="card-body d-flex flex-column p-3">
                    <p class="product-category text-secondary mb-2">${escapeHtml(product.category)}</p>
                    <h6 class="product-title">${escapeHtml(product.title)}</h6>
                    <p class="fw-bold fs-5 mt-2 mb-3">$${Number(product.price).toFixed(2)}</p>
                    <button class="btn btn-dark w-100 mt-auto add-to-cart" type="button" data-product-id="${product.id}">
                        Add to Cart
                    </button>
                </div>
            </article>
        </div>`).join("");

    productContainer.querySelectorAll(".add-to-cart").forEach(button => {
        button.addEventListener("click", () => {
            const product = allProducts.find(item => item.id === Number(button.dataset.productId));
            if (!product) return;
            addToCart(product);
            const originalText = button.textContent;
            button.textContent = "Added!";
            button.disabled = true;
            setTimeout(() => {
                button.textContent = originalText;
                button.disabled = false;
            }, 900);
        });
    });
}

searchInput?.addEventListener("input", event => {
    searchTerm = event.target.value.trim().toLowerCase();
    clearFiltersButton.classList.toggle("d-none", activeCategory === "all" && !searchTerm);
    renderProducts();
});

clearFiltersButton?.addEventListener("click", () => {
    activeCategory = "all";
    searchTerm = "";
    searchInput.value = "";
    clearFiltersButton.classList.add("d-none");
    categoryContainer.querySelectorAll(".category-button").forEach(button => {
        button.classList.toggle("active", button.dataset.category === "all");
    });
    renderProducts();
});

updateCartCount();
fetchProducts();