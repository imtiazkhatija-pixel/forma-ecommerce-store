
const API_URL = "https://fakestoreapi.com/products";

// DOM Elements
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");

const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const cartItems = document.getElementById("cartItems");

const cartCount = document.getElementById("cartCount");
const productTotal = document.getElementById("productTotal");

// Application Data
let products = [];

let cart = JSON.parse(localStorage.getItem("formaCart")) || [];

// Currency
const formatPrice = (price) => "$" + price.toFixed(2);

// Save cart in localStorage
function saveCart() {
    localStorage.setItem("formaCart", JSON.stringify(cart));
}

// Fetch products from FakeStoreAPI
async function loadProducts() {

    try {

        productGrid.innerHTML =
            '<p class="loading">Loading products...</p>';

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load products");
        }

        products = await response.json();

        showCategories();
        displayProducts(products);

    } catch (error) {

        productGrid.innerHTML =
            '<p class="empty-products">Unable to load products. Please check your internet connection and refresh.</p>';

        productTotal.textContent = "Products unavailable";

        console.error(error);
    }
}

// Display categories
function showCategories() {

    const categories = [
        ...new Set(products.map(product => product.category))
    ];

    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category;
        option.textContent =
            category.charAt(0).toUpperCase() + category.slice(1);

        categoryFilter.appendChild(option);
    });
}

// Display products
function displayProducts(items) {

    productGrid.innerHTML = "";

    productTotal.textContent =
        `${items.length} Products Available`;

    if (items.length === 0) {

        productGrid.innerHTML =
            '<p class="empty-products">No products found!</p>';

        return;
    }

    items.forEach(product => {

        const card = document.createElement("article");

        card.className = "product-card";

        const rating = product.rating?.rate || 0;

        const badge = rating >= 4.5 ? "TOP RATED" : "POPULAR";

        card.innerHTML = `

            <div class="product-image">

                <span class="product-badge">
                    ${badge}
                </span>

                <img
                    src="${product.image}"
                    alt="Product image"
                    loading="lazy"
                >

            </div>

            <div class="product-info">

                <p class="product-category">
                    ${product.category}
                </p>

                <h3>
                    ${product.title}
                </h3>

                <p class="rating">
                    ★ ${rating} / 5
                    (${product.rating?.count || 0} reviews)
                </p>

                <div class="product-bottom">

                    <span class="price">
                        ${formatPrice(product.price)}
                    </span>

                    <button
                        class="add-btn"
                        data-id="${product.id}">
                        Add +
                    </button>

                </div>

            </div>
        `;

        productGrid.appendChild(card);
    });
}

// Search products
function searchProducts() {

    const searchText = searchInput.value.toLowerCase().trim();

    const selectedCategory = categoryFilter.value;

    let filteredProducts = products.filter(product => {

        const matchesSearch =
            product.title.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    // Sorting
    const sortValue = sortFilter.value;

    if (sortValue === "low") {

        filteredProducts.sort((a, b) => a.price - b.price);

    } else if (sortValue === "high") {

        filteredProducts.sort((a, b) => b.price - a.price);

    } else if (sortValue === "rating") {

        filteredProducts.sort(
            (a, b) => b.rating.rate - a.rating.rate
        );
    }

    displayProducts(filteredProducts);
}

// Add product to cart
function addToCart(id) {

    const product = products.find(item => item.id === id);

    if (!product) return;

    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {

        existingItem.quantity++;

    } else {

        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveCart();
    updateCart();

}

// Increase or decrease quantity
function changeQuantity(id, change) {

    const item = cart.find(product => product.id === id);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {

        cart = cart.filter(product => product.id !== id);

    }

    saveCart();
    updateCart();
}

// Remove item
function removeItem(id) {

    cart = cart.filter(item => item.id !== id);

    saveCart();
    updateCart();
}

// Update cart UI
function updateCart() {

    cartItems.innerHTML = "";

    let totalItems = 0;
    let subtotal = 0;

    cart.forEach(item => {

        totalItems += item.quantity;

        subtotal += item.price * item.quantity;

        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";

        cartItem.innerHTML = `

            <img src="${item.image}" alt="Product">

            <div class="cart-item-info">

                <h4>${item.title}</h4>

                <p>${formatPrice(item.price)}</p>

                <div class="quantity">

                    <button data-action="minus"
                        data-id="${item.id}">−</button>

                    <span>${item.quantity}</span>

                    <button data-action="plus"
                        data-id="${item.id}">+</button>

                </div>

                <button
                    class="remove-btn"
                    data-action="remove"
                    data-id="${item.id}">
                    Remove
                </button>

            </div>
        `;

        cartItems.appendChild(cartItem);
    });

    // Cart count
    cartCount.textContent = totalItems;

    // Calculations
    const tax = subtotal * 0.05;

    const shipping = subtotal === 0 ? 0 :
        subtotal >= 100 ? 0 : 10;

    const total = subtotal + tax + shipping;

    document.getElementById("subtotal").textContent =
        formatPrice(subtotal);

    document.getElementById("tax").textContent =
        formatPrice(tax);

    document.getElementById("shipping").textContent =
        shipping === 0 && subtotal > 0 ?
        "FREE" : formatPrice(shipping);

    document.getElementById("total").textContent =
        formatPrice(total);

    // Empty cart message
    if (cart.length === 0) {

        cartItems.innerHTML = `
            <p class="empty-products">
                Your shopping bag is empty.
            </p>
        `;
    }

    document.getElementById("checkoutBtn").disabled =
        cart.length === 0;
}

// Open cart
function openCart() {

    cartDrawer.classList.add("active");
    overlay.classList.add("active");

}

// Close cart
function closeCart() {

    cartDrawer.classList.remove("active");
    overlay.classList.remove("active");

}

// Checkout
function checkout() {

    if (cart.length === 0) return;

    const subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    const tax = subtotal * 0.05;

    const shipping = subtotal >= 100 ? 0 : 10;

    const total = subtotal + tax + shipping;

    const confirmed = confirm(
        "Confirm your order?\n\n" +
        "Subtotal: " + formatPrice(subtotal) + "\n" +
        "Tax: " + formatPrice(tax) + "\n" +
        "Shipping: " + formatPrice(shipping) + "\n" +
        "Total: " + formatPrice(total)
    );

    if (confirmed) {

        alert(
            "Thank you for shopping with FORMA!\n" +
            "Your demo order has been placed successfully."
        );

        cart = [];

        saveCart();
        updateCart();
        closeCart();
    }
}

// Event Listeners

searchInput.addEventListener("input", searchProducts);

categoryFilter.addEventListener("change", searchProducts);

sortFilter.addEventListener("change", searchProducts);

document.getElementById("openCart")
    .addEventListener("click", openCart);

document.getElementById("closeCart")
    .addEventListener("click", closeCart);

overlay.addEventListener("click", closeCart);

document.getElementById("checkoutBtn")
    .addEventListener("click", checkout);

// Product buttons using event delegation
productGrid.addEventListener("click", function(event) {

    const button = event.target.closest(".add-btn");

    if (!button) return;

    const id = Number(button.dataset.id);

    addToCart(id);
});

// Cart buttons using event delegation
cartItems.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const id = Number(button.dataset.id);

    const action = button.dataset.action;

    if (action === "plus") {

        changeQuantity(id, 1);

    } else if (action === "minus") {

        changeQuantity(id, -1);

    } else if (action === "remove") {

        removeItem(id);
    }
});

// Start Application
updateCart();
loadProducts();
