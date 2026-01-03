// Configuration - Change this to your GPay QR image path
const GPAY_QR_IMAGE_PATH = 'image/gpay-qr.jpeg'; // Change this to your image file name/path

// Data Storage
let menuItems = JSON.parse(localStorage.getItem('menuItems')) || [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let salesHistory = JSON.parse(localStorage.getItem('salesHistory')) || [];

// Initialize default menu items if empty
if (menuItems.length === 0) {
    menuItems = [
        {
            id: 1,
            name: 'Classic Salted Chips',
            category: 'chips',
            price: 20.00,
            image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            description: 'Crispy and delicious salted chips'
        },
        {
            id: 2,
            name: 'Cheese & Onion Chips',
            category: 'chips',
            price: 25.00,
            image: 'https://images.unsplash.com/photo-1562967914-608f82629710?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            description: 'Flavorful cheese and onion chips'
        },
        {
            id: 3,
            name: 'Chocolate Bar',
            category: 'sweets',
            price: 15.00,
            image: 'https://images.unsplash.com/photo-1606312619070-d48b4bcbcb9a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            description: 'Rich chocolate bar'
        },
        {
            id: 4,
            name: 'Candy Mix',
            category: 'sweets',
            price: 30.00,
            image: 'https://images.unsplash.com/photo-1603532648955-039310d9ed75?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            description: 'Assorted candy mix'
        },
        {
            id: 5,
            name: 'Butter Cookies',
            category: 'biscuits',
            price: 35.00,
            image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            description: 'Delicious butter cookies'
        },
        {
            id: 6,
            name: 'Chocolate Biscuits',
            category: 'biscuits',
            price: 40.00,
            image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            description: 'Crunchy chocolate biscuits'
        }
    ];
    saveMenuItems();
}

// Save functions
function saveMenuItems() {
    localStorage.setItem('menuItems', JSON.stringify(menuItems));
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function saveSalesHistory() {
    localStorage.setItem('salesHistory', JSON.stringify(salesHistory));
}

// Check QR Code library availability
function checkQRCodeLibrary() {
    if (typeof QRCode === 'undefined') {
        console.warn('QR Code library not loaded yet. Will retry when needed.');
        return false;
    }
    return true;
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    renderMenu();
    renderCart();
    
    // Check QR code library after page loads
    setTimeout(function() {
        if (!checkQRCodeLibrary()) {
            console.warn('QR Code library may not be available. Please check internet connection.');
        }
    }, 1000);
});

// Menu Functions
function renderMenu() {
    const menuGrid = document.getElementById('menuGrid');
    menuGrid.innerHTML = '';
    
    if (menuItems.length === 0) {
        menuGrid.innerHTML = '<p>No items available. Add items from Admin Panel.</p>';
        return;
    }
    
    menuItems.forEach(item => {
        const menuItem = document.createElement('div');
        menuItem.className = 'menu-item';
        menuItem.dataset.category = item.category;
        menuItem.onclick = () => addToCart(item.id);
        
        menuItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/200x150?text=No+Image'">
            <h3>${item.name}</h3>
            <p class="description">${item.description}</p>
            <p class="price">₹${item.price.toFixed(2)}</p>
        `;
        
        menuGrid.appendChild(menuItem);
    });
}

function filterCategory(category) {
    const menuItems = document.querySelectorAll('.menu-item');
    const tabs = document.querySelectorAll('.tab-btn');
    
    tabs.forEach(tab => tab.classList.remove('active'));
    event.target.classList.add('active');
    
    menuItems.forEach(item => {
        if (category === 'all' || item.dataset.category === category) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

// Cart Functions
function addToCart(itemId) {
    const item = menuItems.find(i => i.id === itemId);
    if (!item) return;
    
    const cartItem = cart.find(c => c.id === itemId);
    if (cartItem) {
        cartItem.quantity += 1;
    } else {
        cart.push({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: 1
        });
    }
    
    saveCart();
    renderCart();
    
    // Show notification
    showNotification(`${item.name} added to cart!`);
}

function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    saveCart();
    renderCart();
}

function updateQuantity(itemId, change) {
    const cartItem = cart.find(c => c.id === itemId);
    if (!cartItem) return;
    
    cartItem.quantity += change;
    
    if (cartItem.quantity <= 0) {
        removeFromCart(itemId);
    } else {
        saveCart();
        renderCart();
    }
}

function clearCart() {
    if (cart.length === 0) {
        showNotification('Cart is already empty!');
        return;
    }
    
    if (confirm('Are you sure you want to clear the cart?')) {
        cart = [];
        saveCart();
        renderCart();
        showNotification('Cart cleared!');
    }
}

function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const totalEl = document.getElementById('total');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        totalEl.textContent = '₹0.00';
        return;
    }
    
    cartItems.innerHTML = '';
    
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>₹${item.price.toFixed(2)} × ${item.quantity}</p>
            </div>
            <div class="cart-item-controls">
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                <span class="quantity">${item.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
            </div>
            <div class="cart-item-price">₹${itemTotal.toFixed(2)}</div>
        `;
        
        cartItems.appendChild(cartItem);
    });
    
    totalEl.textContent = `₹${total.toFixed(2)}`;
}

function getCartTotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

// Admin Panel Functions
function showAdminPanel() {
    document.getElementById('adminModal').style.display = 'block';
    renderAdminItems();
}

function closeAdminPanel() {
    document.getElementById('adminModal').style.display = 'none';
    resetForm();
}

function resetForm() {
    document.getElementById('itemForm').reset();
    document.getElementById('itemId').value = '';
}

function renderAdminItems() {
    const adminItemsList = document.getElementById('adminItemsList');
    adminItemsList.innerHTML = '';
    
    if (menuItems.length === 0) {
        adminItemsList.innerHTML = '<p>No items. Add your first item above.</p>';
        return;
    }
    
    menuItems.forEach(item => {
        const adminItem = document.createElement('div');
        adminItem.className = 'admin-item';
        adminItem.innerHTML = `
            <div class="admin-item-info">
                <h4>${item.name}</h4>
                <p>${item.category} - ₹${item.price.toFixed(2)}</p>
            </div>
            <div class="admin-item-actions">
                <button class="btn btn-primary btn-small" onclick="editItem(${item.id})">Edit</button>
                <button class="btn btn-danger btn-small" onclick="deleteItem(${item.id})">Delete</button>
            </div>
        `;
        adminItemsList.appendChild(adminItem);
    });
}

document.getElementById('itemForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const id = document.getElementById('itemId').value;
    const name = document.getElementById('itemName').value;
    const category = document.getElementById('itemCategory').value;
    const price = parseFloat(document.getElementById('itemPrice').value);
    const image = document.getElementById('itemImage').value;
    const description = document.getElementById('itemDescription').value;
    
    if (id) {
        // Update existing item
        const index = menuItems.findIndex(item => item.id == id);
        if (index !== -1) {
            menuItems[index] = { ...menuItems[index], name, category, price, image, description };
            saveMenuItems();
            renderMenu();
            renderAdminItems();
            resetForm();
            showNotification('Item updated successfully!');
        }
    } else {
        // Create new item
        const newId = menuItems.length > 0 ? Math.max(...menuItems.map(i => i.id)) + 1 : 1;
        menuItems.push({
            id: newId,
            name,
            category,
            price,
            image,
            description
        });
        saveMenuItems();
        renderMenu();
        renderAdminItems();
        resetForm();
        showNotification('Item added successfully!');
    }
});

function editItem(id) {
    const item = menuItems.find(i => i.id === id);
    if (!item) return;
    
    document.getElementById('itemId').value = item.id;
    document.getElementById('itemName').value = item.name;
    document.getElementById('itemCategory').value = item.category;
    document.getElementById('itemPrice').value = item.price;
    document.getElementById('itemImage').value = item.image;
    document.getElementById('itemDescription').value = item.description || '';
    
    document.getElementById('itemForm').scrollIntoView({ behavior: 'smooth' });
}

function deleteItem(id) {
    if (confirm('Are you sure you want to delete this item?')) {
        menuItems = menuItems.filter(item => item.id !== id);
        saveMenuItems();
        renderMenu();
        renderAdminItems();
        showNotification('Item deleted successfully!');
    }
}

// Payment Functions
function showPayment() {
    if (cart.length === 0) {
        showNotification('Cart is empty! Add items to cart first.');
        return;
    }
    
    const total = getCartTotal();
    document.getElementById('paymentTotal').textContent = total.toFixed(2);
    
    // Get QR image and canvas elements
    const gpayImage = document.getElementById('gpayQrImage');
    const qrCanvas = document.getElementById('qrCode');
    const qrContainer = qrCanvas.parentElement;
    
    // Reset image state
    gpayImage.style.display = 'none';
    qrCanvas.style.display = 'none';
    
    // Set up event handlers BEFORE changing src
    gpayImage.onload = function() {
        // Image loaded successfully
        gpayImage.style.display = 'block';
        qrCanvas.style.display = 'none';
        // Clear any error messages
        if (qrContainer.querySelector('div')) {
            qrContainer.innerHTML = '';
            qrContainer.appendChild(gpayImage);
            qrContainer.appendChild(qrCanvas);
        }
    };
    
    gpayImage.onerror = function() {
        // Image not found
        gpayImage.style.display = 'none';
        
        // Try alternative paths
        const alternativePaths = [
            'gpay-qr.png',
            'gpay-qr.jpg',
            'gpay-qr.jpeg',
            'image/gpay-qr.jpg',
            'image/gpay-qr.jpeg'
        ];
        
        let currentPathIndex = 0;
        const tryNextPath = () => {
            if (currentPathIndex < alternativePaths.length) {
                gpayImage.src = alternativePaths[currentPathIndex++];
            } else {
                // All paths failed, show fallback
                showFallback();
            }
        };
        
        // Remove old handlers and set new one
        gpayImage.onerror = tryNextPath;
        tryNextPath();
    };
    
    function showFallback() {
        gpayImage.style.display = 'none';
        
        // Fallback: Try to generate QR code if library is available
        if (typeof QRCode !== 'undefined') {
            generateQRCode();
        } else {
            qrContainer.innerHTML = `
                <div style="padding: 20px; text-align: center;">
                    <p style="color: #dc3545; margin-bottom: 10px;">⚠️ GPay QR image not found</p>
                    <p style="color: #666; font-size: 0.9em; margin-bottom: 10px;">Please add your GPay QR code image to one of these locations:</p>
                    <ul style="text-align: left; display: inline-block; color: #666; font-size: 0.9em; margin: 10px 0;">
                        <li>image/gpay-qr.png</li>
                        <li>image/gpay-qr.jpg</li>
                        <li>gpay-qr.png (in root folder)</li>
                    </ul>
                    <p style="color: #667eea; font-size: 1.2em; margin-top: 15px; font-weight: bold;">Total: ₹${total.toFixed(2)}</p>
                </div>
            `;
        }
    }
    
    function generateQRCode() {
        // Clear previous QR code
        const ctx = qrCanvas.getContext('2d');
        ctx.clearRect(0, 0, qrCanvas.width, qrCanvas.height);
        
        // Generate QR Code with payment information
        const paymentInfo = `ZAM ZAM Hot Chips\n\nPayment Amount: ₹${total.toFixed(2)}\nDate: ${new Date().toLocaleString()}\nItems: ${cart.length}\n\nScan with any UPI app to pay`;
        
        // Generate QR code
        try {
            QRCode.toCanvas(qrCanvas, paymentInfo, {
                width: 280,
                margin: 3,
                color: {
                    dark: '#000000',
                    light: '#FFFFFF'
                },
                errorCorrectionLevel: 'M'
            }, function (error) {
                if (error) {
                    console.error('QR Code generation error:', error);
                    showFallback();
                } else {
                    // Ensure canvas is visible
                    qrCanvas.style.display = 'block';
                    gpayImage.style.display = 'none';
                }
            });
        } catch (e) {
            console.error('QR Code error:', e);
            showFallback();
        }
    }
    
    // Try to load the image (trigger onload/onerror)
    // Use a timestamp to force reload
    gpayImage.src = GPAY_QR_IMAGE_PATH + '?t=' + Date.now();
    
    document.getElementById('paymentModal').style.display = 'block';
}

function closePayment() {
    document.getElementById('paymentModal').style.display = 'none';
}

function completePayment() {
    if (cart.length === 0) return;
    
    const total = getCartTotal();
    const sale = {
        id: Date.now(),
        date: new Date().toISOString(),
        items: [...cart],
        total: total
    };
    
    salesHistory.push(sale);
    saveSalesHistory();
    
    cart = [];
    saveCart();
    renderCart();
    
    closePayment();
    showNotification('Payment completed successfully!');
}

// Print Bill
function printBill() {
    if (cart.length === 0) {
        showNotification('Cart is empty! Nothing to print.');
        return;
    }
    
    const printWindow = window.open('', '_blank');
    const total = getCartTotal();
    
    printWindow.document.write(`
        <html>
            <head>
                <title>Bill - Hot Chips</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        padding: 20px;
                        max-width: 400px;
                        margin: 0 auto;
                    }
                    .header {
                        text-align: center;
                        border-bottom: 2px solid #333;
                        padding-bottom: 10px;
                        margin-bottom: 20px;
                    }
                    .item {
                        display: flex;
                        justify-content: space-between;
                        padding: 5px 0;
                        border-bottom: 1px dotted #ccc;
                    }
                    .total-section {
                        margin-top: 20px;
                        border-top: 2px solid #333;
                        padding-top: 10px;
                    }
                    .total-row {
                        display: flex;
                        justify-content: space-between;
                        margin: 5px 0;
                    }
                    .grand-total {
                        font-weight: bold;
                        font-size: 1.2em;
                    }
                    .footer {
                        text-align: center;
                        margin-top: 30px;
                        padding-top: 20px;
                        border-top: 1px solid #ccc;
                        color: #666;
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>🍟 ZAM ZAM Hot Chips</h1>
                    <p>Bill Receipt</p>
                    <p>${new Date().toLocaleString()}</p>
                </div>
                <div class="items">
    `);
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        printWindow.document.write(`
            <div class="item">
                <span>${item.name} (${item.quantity}x)</span>
                <span>₹${itemTotal.toFixed(2)}</span>
            </div>
        `);
    });
    
    printWindow.document.write(`
                </div>
                <div class="total-section">
                    <div class="total-row grand-total">
                        <span>Total:</span>
                        <span>₹${total.toFixed(2)}</span>
                    </div>
                </div>
                <div class="footer">
                    <p>Thank you for your purchase!</p>
                    <p>Visit us again!</p>
                </div>
            </body>
        </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
}

// Monthly Report
function showMonthlyReport() {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const monthlySales = salesHistory.filter(sale => {
        const saleDate = new Date(sale.date);
        return saleDate.getMonth() === currentMonth && saleDate.getFullYear() === currentYear;
    });
    
    const totalSales = monthlySales.reduce((sum, sale) => sum + sale.total, 0);
    const totalOrders = monthlySales.length;
    const avgOrder = totalOrders > 0 ? totalSales / totalOrders : 0;
    
    document.getElementById('totalSales').textContent = `₹${totalSales.toFixed(2)}`;
    document.getElementById('totalOrders').textContent = totalOrders;
    document.getElementById('avgOrder').textContent = `₹${avgOrder.toFixed(2)}`;
    
    const salesTableBody = document.getElementById('salesTableBody');
    salesTableBody.innerHTML = '';
    
    if (monthlySales.length === 0) {
        salesTableBody.innerHTML = '<tr><td colspan="3" style="text-align: center;">No sales this month</td></tr>';
    } else {
        monthlySales.reverse().forEach(sale => {
            const row = document.createElement('tr');
            const date = new Date(sale.date);
            const itemsList = sale.items.map(item => `${item.name} (${item.quantity}x)`).join(', ');
            
            row.innerHTML = `
                <td>${date.toLocaleString()}</td>
                <td>${itemsList}</td>
                <td>₹${sale.total.toFixed(2)}</td>
            `;
            salesTableBody.appendChild(row);
        });
    }
    
    document.getElementById('reportModal').style.display = 'block';
}

function closeReport() {
    document.getElementById('reportModal').style.display = 'none';
}

// Notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #28a745;
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Close modals when clicking outside
window.onclick = function(event) {
    const adminModal = document.getElementById('adminModal');
    const paymentModal = document.getElementById('paymentModal');
    const reportModal = document.getElementById('reportModal');
    
    if (event.target === adminModal) {
        closeAdminPanel();
    }
    if (event.target === paymentModal) {
        closePayment();
    }
    if (event.target === reportModal) {
        closeReport();
    }
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

