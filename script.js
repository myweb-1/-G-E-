let cart = [];
let currentModalProductId = null;
let currentModalProductName = "";
let currentModalProductPrice = 0;
let modalImagesArray = [];
let currentImageIndex = 0;
let selectedRating = 0;
let selectedBundleType = 'single';

const BOT_TOKEN = "9259879377:AAG01WR9kKSD5XUKLvAUgm2QmiXJmqJrtzg"; 
const CHAT_ID = "8997470767";

const SIZE_GUIDES = {
    compression: {
        title: "📐 Compression Size Chart:",
        svg: `
            <svg viewBox="0 0 64 64">
                <path d="M22 12 L42 12 L52 22 L46 28 L42 24 L42 52 L22 52 L22 24 L18 28 L12 22 Z" />
                <line x1="22" y1="30" x2="42" y2="30" stroke="#ff4444" stroke-dasharray="2 2" />
            </svg>
        `,
        headers: ["Size", "Weight Range", "Height Range"],
        rows: [
            ["M", "55 - 68 kg", "160 - 172 cm"],
            ["L", "69 - 78 kg", "170 - 178 cm"],
            ["XL", "79 - 88 kg", "170 - 178 cm"],
            ["XXL", "89 - 100 kg", "180 - 192 cm"]
        ]
    },
    hoodie: {
        title: "🧥 Box Fit Hoodie (Round & Zip-Up) Chart:",
        svg: `
            <svg viewBox="0 0 64 64">
                <path d="M25 11 Q32 17 39 11 L53 21 L47 30 L42 25 L42 53 L22 53 L22 25 L17 30 L11 21 Z" />
                <line x1="22" y1="28" x2="42" y2="28" stroke="#ff4444" stroke-dasharray="2 2" />
                <line x1="32" y1="14" x2="32" y2="53" stroke="#888" stroke-dasharray="2 2" />
            </svg>
        `,
        headers: ["Size", "Chest / Len", "W / H"],
        rows: [
            ["M", "58 / 66 cm", "55-68kg | 160-172cm"],
            ["L", "61 / 69 cm", "69-78kg | 170-178cm"],
            ["XL", "64 / 72 cm", "79-88kg | 170-178cm"],
            ["XXL", "67 / 75 cm", "89-100kg | 180-192cm"]
        ]
    },
    pants: {
        title: "👖 Balloon Fit Pants Chart:",
        svg: `
            <svg viewBox="0 0 64 64">
                <rect x="18" y="10" width="28" height="6" rx="2" />
                <path d="M19 16 L15 54 L28 54 L32 30 L36 54 L49 54 L45 16 Z" />
                <line x1="17" y1="27" x2="30" y2="27" stroke="#ff4444" stroke-dasharray="2 2" />
            </svg>
        `,
        headers: ["Size", "Waist / Thigh", "Len / W-H"],
        rows: [
            ["M", "34-44 / 34cm", "100cm | 55-68kg"],
            ["L", "36-47 / 36cm", "103cm | 69-78kg"],
            ["XL", "38-50 / 38cm", "106cm | 79-88kg"],
            ["XXL", "41-54 / 40cm", "109cm | 89-100kg"]
        ]
    }
};

function getProductSizeGuideType(productName = "") {
    const lower = productName.toLowerCase();
    if (lower.includes("pants") || lower.includes("balloon") || lower.includes("baggy")) {
        return "pants";
    }
    if (lower.includes("hoodie") || lower.includes("zip") || lower.includes("round") || lower.includes("suit")) {
        return "hoodie";
    }
    return "compression";
}

function renderSizeGuideForProduct(productName) {
    const guideType = getProductSizeGuideType(productName);
    const guide = SIZE_GUIDES[guideType] || SIZE_GUIDES.compression;

    const titleEl = document.getElementById("sizeGuideTitle");
    const sketchEl = document.getElementById("sizeGuideSketch");
    const wrapperEl = document.getElementById("sizeGuideTableWrapper");

    if (titleEl) titleEl.innerText = guide.title;
    if (sketchEl) sketchEl.innerHTML = guide.svg;
    if (wrapperEl) {
        const headHtml = guide.headers.map(h => `<th>${h}</th>`).join("");
        const bodyHtml = guide.rows
            .map(row => `<tr><td><strong>${row[0]}</strong></td><td>${row[1]}</td><td>${row[2]}</td></tr>`)
            .join("");

        wrapperEl.innerHTML = `
            <table class="size-guide-table">
                <thead><tr>${headHtml}</tr></thead>
                <tbody>${bodyHtml}</tbody>
            </table>
        `;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    initStars();
    renderSizeGuideForProduct("compression");
});

function startHiddenAudio() {
    const audio = document.getElementById('bgAudio');
    if (audio) {
        audio.play().then(() => {
            document.removeEventListener('click', startHiddenAudio);
            document.removeEventListener('touchstart', startHiddenAudio);
        }).catch((error) => {
            console.log("Audio play blocked, waiting for user interaction.", error);
        });
    }
}
document.addEventListener('click', startHiddenAudio);
document.addEventListener('touchstart', startHiddenAudio);

function toggleMenu() {
    document.getElementById('menuSidebar').classList.toggle('active');
}

function openFabricModal(e, tabType = 'compression') {
    if (e && e.preventDefault) e.preventDefault();
    const sidebar = document.getElementById('menuSidebar');
    if (sidebar && sidebar.classList.contains('active')) toggleMenu();
    
    const modal = document.getElementById('fabricModal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        switchFabricTab(tabType);
    }
}

function closeFabricModal() { 
    const modal = document.getElementById('fabricModal');
    if (modal) {
        modal.classList.remove('active'); 
        document.body.style.overflow = ''; 
    }
}

function closeFabricModalOutsideClick(e) { 
    if (e.target.id === 'fabricModal') closeFabricModal(); 
}

function switchFabricTab(type) {
    const compTab = document.getElementById('compressionTab');
    const hoodiesTab = document.getElementById('hoodiesTab');
    const pantsTab = document.getElementById('pantsTab');
    const buttons = document.querySelectorAll('.fabric-tabs .tab-btn');
    
    if (compTab) compTab.style.display = 'none';
    if (hoodiesTab) hoodiesTab.style.display = 'none';
    if (pantsTab) pantsTab.style.display = 'none';
    
    buttons.forEach(btn => {
        btn.style.color = '#aaa';
        btn.style.borderBottom = '2px solid transparent';
    });
    
    if (type === 'compression' && compTab) {
        compTab.style.display = 'block';
        if (buttons[0]) { buttons[0].style.color = '#fff'; buttons[0].style.borderBottom = '2px solid #ff4444'; }
    } else if (type === 'hoodies' && hoodiesTab) {
        hoodiesTab.style.display = 'block';
        if (buttons[1]) { buttons[1].style.color = '#fff'; buttons[1].style.borderBottom = '2px solid #ff4444'; }
    } else if (type === 'pants' && pantsTab) {
        pantsTab.style.display = 'block';
        if (buttons[2]) { buttons[2].style.color = '#fff'; buttons[2].style.borderBottom = '2px solid #ff4444'; }
    }
}

function openAboutModal(e) { 
    e.preventDefault(); 
    const sidebar = document.getElementById('menuSidebar'); 
    if (sidebar && sidebar.classList.contains('active')) toggleMenu(); 
    const modal = document.getElementById('aboutModal');
    if (modal) {
        modal.classList.add('active'); 
        document.body.style.overflow = 'hidden'; 
    }
}

function closeAboutModal() { 
    const modal = document.getElementById('aboutModal');
    if (modal) {
        modal.classList.remove('active'); 
        document.body.style.overflow = ''; 
    }
}

function closeAboutModalOnOutsideClick(e) { 
    if (e.target.id === 'aboutModal') closeAboutModal(); 
}

function openReviewModalFromFooter(e) { 
    e.preventDefault(); 
    document.getElementById('reviewOverlay').classList.add('active'); 
}

function closeReviewModalOnOutsideClick(e) { 
    if (e.target.id === 'reviewOverlay') closeReviewAndReset(); 
}

function closeReviewAndReset() { 
    document.getElementById('reviewOverlay').classList.remove('active'); 
}

function initStars() {
    const stars = document.querySelectorAll('#ratingStars .star');
    stars.forEach(star => {
        star.addEventListener('click', function() {
            selectedRating = parseInt(this.getAttribute('data-value'));
            stars.forEach(s => {
                if (parseInt(s.getAttribute('data-value')) <= selectedRating) {
                    s.classList.add('selected');
                } else {
                    s.classList.remove('selected');
                }
            });
        });
    });
}

function submitReview() {
    const name = document.getElementById('reviewerName').value;
    const text = document.getElementById('reviewText').value;
    if (!name || !text || selectedRating === 0) {
        alert("من فضلك املأ جميع الحقول واقترح تقييماً بالنجوم.");
        return;
    }
    alert("شكراً لك! تم إرسال تقييمك إلى الـ Abyss بنجاح.");
    closeReviewAndReset();
}

function toggleCart() { 
    document.getElementById('cartSidebar').classList.toggle('active'); 
}

function scrollToTop() { 
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
}

function selectBundle(type, price) {
    selectedBundleType = type;
    currentModalProductPrice = price;
    
    document.querySelectorAll('.bundle-card').forEach(card => card.classList.remove('active'));
    if (event && event.currentTarget) {
        event.currentTarget.classList.add('active');
    }
    
    const priceDisplay = document.getElementById('modalProductPrice');
    if (priceDisplay) {
        priceDisplay.innerText = price + " EGP";
    }
}

function openProductModal(event, id, name, price, img1, img2) {
    const card = event.currentTarget;
    
    if (card && (
        card.classList.contains('sold-out') || 
        card.classList.contains('Sold-Out') || 
        card.classList.contains('Restock-ing') || 
        card.classList.contains('restocking')
    )) {
        alert("عذراً، هذا المنتج غير متاح حالياً ولا يمكن طلبه في الوقت الحالي.");
        return;
    }

    currentModalProductId = id;
    selectedBundleType = 'single';
    currentModalProductPrice = price;

    const defaultBundleInput = document.querySelector('input[value="single"]');
    if (defaultBundleInput) defaultBundleInput.checked = true;
    
    document.querySelectorAll('.bundle-card').forEach((c, idx) => {
        if (idx === 0) c.classList.add('active');
        else c.classList.remove('active');
    });

    const bundleSection = document.querySelector('.bundle-options-container');
    const bundleTitle = document.querySelector('.bundle-section-title');
    
    if (name.toLowerCase().includes('pants') || name.toLowerCase().includes('baggy')) {
        if (bundleSection) bundleSection.style.display = 'flex';
        if (bundleTitle) bundleTitle.style.display = 'block';
    } else {
        if (bundleSection) bundleSection.style.display = 'none';
        if (bundleTitle) bundleTitle.style.display = 'none';
    }

    currentModalProductName = name;
    modalImagesArray = [img1, img2];
    currentImageIndex = 0;

    renderSizeGuideForProduct(name);

    document.getElementById('modalProductTitle').innerText = name;
    document.getElementById('modalProductPrice').innerText = price + " EGP";
    document.getElementById('modalMainImage').src = img1;
    document.getElementById('thumbFront').src = img1;
    document.getElementById('thumbBack').src = img2;
    document.getElementById('thumbFront').classList.add('active-thumb');
    document.getElementById('thumbBack').classList.remove('active-thumb');

    document.getElementById('productModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function setModalImage(src, index) {
    currentImageIndex = index;
    document.getElementById('modalMainImage').src = src;
    document.querySelectorAll('.modal-thumbnails img').forEach((img, idx) => {
        if (idx === index) img.classList.add('active-thumb');
        else img.classList.remove('active-thumb');
    });
}

function switchModalImage(direction) {
    currentImageIndex = (currentImageIndex + direction + modalImagesArray.length) % modalImagesArray.length;
    setModalImage(modalImagesArray[currentImageIndex], currentImageIndex);
}

function updateCartUI() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const count = document.getElementById('cartCount');
    
    count.innerText = cart.length;
    let total = 0;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-msg">Your cart is empty</p>';
    } else {
        cartItems.innerHTML = cart.map(i => {
            total += (i.price * i.qty);
            return `<div class="cart-item"><h4>${i.name}</h4><p>المقاس: ${i.size} | ${i.price} EGP</p></div>`;
        }).join('');
    }
    cartTotal.innerText = total + " EGP";
}

function openCheckoutForm() {
    if (cart.length === 0) { alert("السلة فارغة!"); return; }
    const productsCost = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const shippingCost = 80;
    const finalTotal = productsCost + shippingCost;

    const priceDisplay = document.getElementById('finalTotalDisplay');
    if (priceDisplay) {
        priceDisplay.value = `${productsCost} + 80 (شحن) = ${finalTotal} EGP`;
    }
    document.getElementById('checkoutOverlay').classList.add('active');
}

function sendOrder(event) {
    event.preventDefault();
    const form = document.getElementById('orderForm');
    
    const clientName = document.getElementById('clientName').value || "غير محدد";
    const clientPhone1 = document.getElementById('clientPhone1').value || "غير محدد";
    const clientPhone2 = document.getElementById('clientPhone2').value || "لا يوجد";
    const clientAddress = document.getElementById('clientAddress').value || "غير محدد";

    const productsCost = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const totalWithShipping = productsCost + 80;
    
    let itemsDetails = cart.map(i => `- ${i.name} (مقاس: ${i.size}) | السعر: ${i.price} EGP`).join('\n');
    
    document.getElementById('orderedProductsDetails').value = cart.map(i => `${i.name} (${i.size})`).join(', ') + ` | الإجمالي شامل الشحن: ${totalWithShipping} EGP`;

    const telegramMessage = 
`أوردر جديد لبراند الملابس!
-----------------------
الاسم: ${clientName}
الموبايل الأساسي: ${clientPhone1}
الموبايل البديل: ${clientPhone2}
العنوان: ${clientAddress}
-----------------------
المنتجات:
${itemsDetails}
-----------------------
إجمالي المنتجات: ${productsCost} EGP
الشحن: 80 EGP
المبلغ الإجمالي: ${totalWithShipping} EGP
الوقت: ${new Date().toLocaleString('ar-EG')}`;

    fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            chat_id: CHAT_ID,
            text: telegramMessage
        })
    }).catch(err => console.log("Telegram Error:", err));

    fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
    })
    .then(response => {
        if (response.ok) {
            alert("تم إرسال الطلب بنجاح!");
            cart = [];
            updateCartUI();
            closeCheckoutForm();
        } else {
            alert("حدث خطأ في الإرسال.");
        }
    })
    .catch(err => alert("خطأ في الاتصال: " + err));
}

function addFromModalToCart() {
    const sizeInput = document.querySelector('input[name="modal-size"]:checked');
    if (!sizeInput) { alert("من فضلك اختر المقاس"); return; }
    
    let finalName = currentModalProductName;
    if (selectedBundleType === 'bundle3') {
        finalName += " (BUY 2 GET 1 FREE Pack)";
    }

    cart.push({ id: currentModalProductId, name: finalName, price: currentModalProductPrice, size: sizeInput.value, qty: 1 });
    updateCartUI();
    closeProductModal();
    toggleCart();
}

function buyItNowFromModal() {
    const sizeInput = document.querySelector('input[name="modal-size"]:checked');
    if (!sizeInput) { alert("من فضلك اختر المقاس"); return; }
    
    let finalName = currentModalProductName;
    if (selectedBundleType === 'bundle3') {
        finalName += " (BUY 2 GET 1 FREE Pack)";
    }

    cart = [{ id: currentModalProductId, name: finalName, price: currentModalProductPrice, size: sizeInput.value, qty: 1 }];
    updateCartUI();
    closeProductModal();
    openCheckoutForm();
}

function closeProductModal() { 
    document.getElementById('productModal').classList.remove('active'); 
    document.body.style.overflow = ''; 
}

function closeProductModalOnOutsideClick(e) { 
    if (e.target.id === 'productModal') closeProductModal(); 
}

function closeCheckoutForm() { 
    document.getElementById('checkoutOverlay').classList.remove('active'); 
}

function closeCheckoutFormOnOutsideClick(e) { 
    if (e.target.id === 'checkoutOverlay') closeCheckoutForm(); 
}
