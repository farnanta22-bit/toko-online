// ==================== DATA DEFAULT ====================
let defaultProducts = [
    { id: 1, name: "Kaos Polos", price: 50000, desc: "Kaos polos kualitas premium", img: "https://via.placeholder.com/200" },
    { id: 2, name: "Sepatu Sneakers", price: 250000, desc: "Sneakers keren dan nyaman", img: "https://via.placeholder.com/200" },
    { id: 3, name: "Tas Ransel", price: 150000, desc: "Tas ransel untuk aktivitas sehari-hari", img: "https://via.placeholder.com/200" }
];

// Cek localStorage produk
if (!localStorage.getItem("products")) {
    localStorage.setItem("products", JSON.stringify(defaultProducts));
}

// ==================== RENDER PRODUK DI HALAMAN UTAMA ====================
function renderProducts() {
    const productList = document.getElementById("productList");
    if (!productList) return;

    let products = JSON.parse(localStorage.getItem("products"));
    productList.innerHTML = "";

    products.forEach(prod => {
        let col = document.createElement("div");
        col.className = "col-md-4 mb-4";
        col.innerHTML = `
            <div class="card h-100">
                <img src="${prod.img}" class="card-img-top" alt="${prod.name}">
                <div class="card-body">
                    <h5 class="card-title">${prod.name}</h5>
                    <p class="card-text text-success fw-bold">Rp ${prod.price.toLocaleString()}</p>
                    <a href="product.html?id=${prod.id}" class="btn btn-primary w-100">Lihat Detail</a>
                </div>
            </div>
        `;
        productList.appendChild(col);
    });
}

// ==================== DETAIL PRODUK ====================
if (document.getElementById("productDetail")) {
    const params = new URLSearchParams(window.location.search);
    const productId = parseInt(params.get("id"));
    let products = JSON.parse(localStorage.getItem("products"));
    const product = products.find(p => p.id === productId);
    const detailContainer = document.getElementById("productDetail");

    if (product) {
        detailContainer.innerHTML = `
            <div class="row">
                <div class="col-md-6">
                    <img src="${product.img}" class="img-fluid rounded shadow-sm" alt="${product.name}">
                </div>
                <div class="col-md-6">
                    <h2>${product.name}</h2>
                    <p class="text-success fw-bold fs-4">Rp ${product.price.toLocaleString()}</p>
                    <p>${product.desc}</p>
                    <button class="btn btn-primary btn-lg" onclick="addToCart(${product.id})">
                        <i class="bi bi-cart-plus"></i> Tambah ke Keranjang
                    </button>
                </div>
            </div>
        `;
    } else {
        detailContainer.innerHTML = "<p>Produk tidak ditemukan.</p>";
    }
    updateCartCount();
}

// ==================== KERANJANG ====================
function addToCart(id) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let products = JSON.parse(localStorage.getItem("products"));
    let item = cart.find(i => i.id === id);

    if (item) {
        item.qty++;
    } else {
        cart.push({ id: id, qty: 1 });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
    alert("Produk ditambahkan ke keranjang!");
}

function updateCartCount() {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let count = cart.reduce((acc, item) => acc + item.qty, 0);
    let el = document.getElementById("cartCount");
    if (el) el.textContent = count;
}

function renderCart() {
    const tableBody = document.querySelector("#cartTable tbody");
    const totalPriceEl = document.getElementById("totalPrice");
    const checkoutBtnContainer = document.getElementById("checkoutBtnContainer");

    if (!tableBody) return;

    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let products = JSON.parse(localStorage.getItem("products"));
    tableBody.innerHTML = "";

    let total = 0;
    cart.forEach((item, index) => {
        let prod = products.find(p => p.id === item.id);
        let subtotal = prod.price * item.qty;
        total += subtotal;

        let row = document.createElement("tr");
        row.innerHTML = `
            <td>${prod.name}</td>
            <td>Rp ${prod.price.toLocaleString()}</td>
            <td>
                <input type="number" min="1" value="${item.qty}" class="form-control" onchange="updateQty(${index}, this.value)">
            </td>
            <td>Rp ${subtotal.toLocaleString()}</td>
            <td><button class="btn btn-danger btn-sm" onclick="removeFromCart(${index})">Hapus</button></td>
        `;
        tableBody.appendChild(row);
    });

    totalPriceEl.textContent = `Total: Rp ${total.toLocaleString()}`;
    checkoutBtnContainer.innerHTML = cart.length > 0 ? `<a href="checkout.html" class="btn btn-success btn-lg">Checkout</a>` : "";
}

function updateQty(index, qty) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart[index].qty = parseInt(qty);
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
    updateCartCount();
}

function removeFromCart(index) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
    updateCartCount();
}

// ==================== ADMIN ====================
let editIndex = null;

function renderAdminProducts() {
    let products = JSON.parse(localStorage.getItem("products"));
    const tableBody = document.querySelector("#adminProductTable tbody");
    if (!tableBody) return;

    tableBody.innerHTML = "";
    products.forEach((p, index) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${p.name}</td>
            <td>Rp ${p.price.toLocaleString()}</td>
            <td>${p.desc}</td>
            <td><img src="${p.img}" width="50"></td>
            <td>
                <button class="btn btn-warning btn-sm" onclick="editProduct(${index})">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="deleteProduct(${index})">Hapus</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function editProduct(index) {
    let products = JSON.parse(localStorage.getItem("products"));
    const prod = products[index];
    document.getElementById("productName").value = prod.name;
    document.getElementById("productPrice").value = prod.price;
    document.getElementById("productDesc").value = prod.desc;
    document.getElementById("productImg").value = prod.img;
    editIndex = index;
    document.querySelector("#productForm button").textContent = "Update Produk";
}

function deleteProduct(index) {
    let products = JSON.parse(localStorage.getItem("products"));
    products.splice(index, 1);
    localStorage.setItem("products", JSON.stringify(products));
    renderAdminProducts();
}

let productForm = document.getElementById("productForm");
if (productForm) {
    productForm.addEventListener("submit", function(e) {
        e.preventDefault();
        let products = JSON.parse(localStorage.getItem("products"));

        let newProduct = {
            id: editIndex !== null ? products[editIndex].id : Date.now(),
            name: document.getElementById("productName").value,
            price: parseInt(document.getElementById("productPrice").value),
            desc: document.getElementById("productDesc").value,
            img: document.getElementById("productImg").value
        };

        if (editIndex !== null) {
            products[editIndex] = newProduct;
            editIndex = null;
            document.querySelector("#productForm button").textContent = "Simpan";
        } else {
            products.push(newProduct);
        }

        localStorage.setItem("products", JSON.stringify(products));
        this.reset();
        renderAdminProducts();
    });
}

// ==================== INISIALISASI ====================
document.addEventListener("DOMContentLoaded", function() {
    if (document.getElementById("productList")) renderProducts();
    if (document.getElementById("cartTable")) renderCart();
    if (document.getElementById("adminProductTable")) renderAdminProducts();
    updateCartCount();
});
