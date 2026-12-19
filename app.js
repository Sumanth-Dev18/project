const productsEl = document.querySelector("#products");
const statusEl = document.querySelector("#status");
const productSelect = document.querySelector("#product-id");
const orderResult = document.querySelector("#order-result");

async function loadProducts() {
  try {
    const response = await fetch("/api/products");
    if (!response.ok) throw new Error("Backend returned " + response.status);
    const products = await response.json();

    productsEl.innerHTML = "";
    productSelect.innerHTML = '<option value="">Choose a product</option>';

    products.forEach(product => {
      const card = document.createElement("article");
      card.className = "product";

      const img = document.createElement("img");
      img.src = product.imageUrl || "https://placehold.co/600x400?text=ShopEase";
      img.alt = product.name;

      const info = document.createElement("div");
      info.className = "product-info";
      const name = document.createElement("h3");
      name.textContent = product.name;
      const description = document.createElement("p");
      description.textContent = product.description || "";
      const price = document.createElement("div");
      price.className = "price";
      price.textContent = "₹" + Number(product.price).toFixed(2);
      info.append(name, description, price);
      card.append(img, info);
      productsEl.append(card);

      const option = document.createElement("option");
      option.value = product.id;
      option.textContent = product.name;
      productSelect.append(option);
    });

    statusEl.textContent = products.length + " products available";
  } catch (error) {
    statusEl.textContent = "Could not load products";
    productsEl.textContent = "Unable to contact the application backend. Check the Apache proxy, internal ALB and backend target health.";
    console.error(error);
  }
}

document.querySelector("#order-form").addEventListener("submit", async event => {
  event.preventDefault();
  orderResult.textContent = "Submitting order…";

  const payload = {
    customerName: document.querySelector("#customer-name").value,
    productId: Number(productSelect.value),
    quantity: Number(document.querySelector("#quantity").value)
  };

  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.detail || result.message || "Order failed");
    orderResult.textContent = `Success! Order #${result.orderId} placed. Total: ₹${Number(result.totalAmount).toFixed(2)}`;
  } catch (error) {
    orderResult.textContent = error.message;
  }
});

loadProducts();
