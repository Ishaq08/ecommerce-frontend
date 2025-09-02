const API_BASE = 'http://localhost:8000/api';

document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  loadCart();

  document.getElementById('viewCartBtn').addEventListener('click', showCart);
  document
    .getElementById('backToProductsBtn')
    .addEventListener('click', showProducts);
  document.getElementById('checkoutBtn').addEventListener('click', checkout);
});

// ================== PRODUCTS ==================

async function loadProducts() {
  try {
    console.log('Loading products...');
    const response = await fetch(`${API_BASE}/products`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('Products data:', data);

    if (data.success && Array.isArray(data.data)) {
      displayProducts(data.data);
    } else {
      console.warn('Unexpected products response format:', data);
    }
  } catch (error) {
    console.error('Error loading products:', error);
  }
}

function displayProducts(products) {
  const productList = document.getElementById('productList');
  productList.innerHTML = '';

  products.forEach((product) => {
    const productCard = document.createElement('div');
    productCard.className = 'product-card';

    const placeholderSvg = `
      <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" fill="#e0e0e0"/>
        <text x="100" y="110" font-family="Arial" font-size="48" font-weight="bold" 
              text-anchor="middle" fill="#666">
          ${product.name.charAt(0).toUpperCase()}
        </text>
      </svg>
    `;

    const imageUrl =
      product.imageUrl && product.imageUrl.trim() !== ''
        ? product.imageUrl
        : `data:image/svg+xml;base64,${btoa(placeholderSvg)}`;

    productCard.innerHTML = `
      <img src="${imageUrl}" alt="${product.name}" 
           style="width: 100%; height: 200px; object-fit: cover; border-radius: 4px;"
           onerror="this.src='data:image/svg+xml;base64,${btoa(
             placeholderSvg
           )}'">
      <h3>${product.name}</h3>
      <p>${product.description || ''}</p>
      <p>$${product.price}</p>
      <button class="add-to-cart-btn" data-id="${
        product._id
      }">Add to Cart</button>
    `;

    productCard
      .querySelector('.add-to-cart-btn')
      .addEventListener('click', () => addToCart(product._id));

    productList.appendChild(productCard);
  });
}

// ================== CART ==================

async function addToCart(productId) {
  try {
    console.log('Adding product to cart:', productId);
    const response = await fetch(`${API_BASE}/cart/add/${productId}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('Add to cart response:', data);

    if (data.success) {
      await loadCart();
      showCart();
      alert('Product added to cart!');
    } else {
      alert('Failed to add product to cart.');
    }
  } catch (error) {
    console.error('Error adding to cart:', error);
    alert('Error adding to cart: ' + error.message);
  }
}

async function loadCart() {
  try {
    console.log('Loading cart...');
    const response = await fetch(`${API_BASE}/cart`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('Cart data:', data);

    if (data.success && Array.isArray(data.cart)) {
      displayCart(data.cart, data.total || 0);
    } else {
      console.warn('Unexpected cart response format:', data);
      displayCart([], 0);
    }
  } catch (error) {
    console.error('Error loading cart:', error);
  }
}

function displayCart(cart, total) {
  console.log('Displaying cart:', cart, 'Total:', total);
  const cartItems = document.getElementById('cartItems');
  const cartTotal = document.getElementById('cartTotal');

  cartItems.innerHTML = '';

  if (cart.length === 0) {
    cartItems.innerHTML = '<p>Your cart is empty.</p>';
  }

  cart.forEach((item) => {
    // ✅ fix: handle when backend sends { product, quantity }
    const product = item.product || item;
    const itemId = product._id || product.id;

    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';

    cartItem.innerHTML = `
      <span>${product.name} - $${product.price} x ${item.quantity || 1}</span>
      <button class="remove-btn" data-id="${itemId}">Remove</button>
    `;

    cartItem
      .querySelector('.remove-btn')
      .addEventListener('click', () => removeFromCart(itemId));

    cartItems.appendChild(cartItem);
  });

  cartTotal.innerHTML = `<p>Total: $${total}</p>`;
}

async function removeFromCart(productId) {
  try {
    const response = await fetch(`${API_BASE}/cart/remove/${productId}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    if (data.success) {
      loadCart();
    }
  } catch (error) {
    console.error('Error removing from cart:', error);
  }
}

async function checkout() {
  try {
    const response = await fetch(`${API_BASE}/cart/checkout`, {
      method: 'POST',
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    if (data.success) {
      alert(`Checkout successful! Total: $${data.total}`);
      loadCart();
    } else {
      alert('Checkout failed. Try again.');
    }
  } catch (error) {
    console.error('Error during checkout:', error);
  }
}

// ================== UI TOGGLE ==================

function showCart() {
  document.getElementById('products').classList.add('hidden');
  document.getElementById('cart').classList.remove('hidden');
}

function showProducts() {
  document.getElementById('cart').classList.add('hidden');
  document.getElementById('products').classList.remove('hidden');
}
