// 1. Initial Page Loader Animation
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  if (loader) {
    loader.classList.add('opacity-0');
    setTimeout(() => {
      loader.style.display = 'none';
      // Trigger counter animations after loader fades
      initCounters();
    }, 500);
  }
  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
});

// 2. Dark/Light Mode Theme Toggle
const themeToggleBtn = document.getElementById('theme-toggle');
const sunIcon = document.getElementById('sun-icon');
const moonIcon = document.getElementById('moon-icon');

// Check local storage or system preference
if (localStorage.getItem('color-theme') === 'dark' || (!('color-theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
  document.documentElement.classList.add('dark');
  sunIcon.classList.remove('hidden');
  moonIcon.classList.add('hidden');
} else {
  document.documentElement.classList.remove('dark');
  sunIcon.classList.add('hidden');
  moonIcon.classList.remove('hidden');
}

themeToggleBtn.addEventListener('click', () => {
  if (document.documentElement.classList.contains('dark')) {
    document.documentElement.classList.remove('dark');
    localStorage.setItem('color-theme', 'light');
    sunIcon.classList.add('hidden');
    moonIcon.classList.remove('hidden');
  } else {
    document.documentElement.classList.add('dark');
    localStorage.setItem('color-theme', 'dark');
    sunIcon.classList.remove('hidden');
    moonIcon.classList.add('hidden');
  }
});

// 3. Navigation Bar Scroll Effects & Scrollspy
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('py-2.5', 'shadow-md');
    navbar.classList.remove('py-4');
  } else {
    navbar.classList.add('py-4');
    navbar.classList.remove('py-2.5', 'shadow-md');
  }
});

// Mobile Hamburger Drawer Logic
const menuToggle = document.getElementById('menu-toggle');
const mobileMenu = document.getElementById('mobile-menu');
const mobileMenuBackdrop = document.getElementById('mobile-menu-backdrop');
const hamburgerIcon = document.getElementById('hamburger-icon');
const closeIcon = document.getElementById('close-icon');

function toggleMobileMenu() {
  const isOpen = !mobileMenu.classList.contains('translate-x-full');
  if (isOpen) {
    mobileMenu.classList.add('translate-x-full');
    mobileMenuBackdrop.classList.add('hidden');
    hamburgerIcon.classList.remove('hidden');
    closeIcon.classList.add('hidden');
  } else {
    mobileMenu.classList.remove('translate-x-full');
    mobileMenuBackdrop.classList.remove('hidden');
    hamburgerIcon.classList.add('hidden');
    closeIcon.classList.remove('hidden');
  }
}

menuToggle.addEventListener('click', toggleMobileMenu);
mobileMenuBackdrop.addEventListener('click', toggleMobileMenu);

// Close menu on nav link click (mobile)
const mobileLinks = document.querySelectorAll('.mobile-nav-link');
mobileLinks.forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.add('translate-x-full');
    mobileMenuBackdrop.classList.add('hidden');
    hamburgerIcon.classList.remove('hidden');
    closeIcon.classList.add('hidden');
  });
});

// Scrollspy active class highlighting
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  let currentSectionId = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 120;
    const sectionHeight = section.clientHeight;
    if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
      currentSectionId = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('text-olive', 'font-bold');
    link.classList.add('text-gray-600', 'dark:text-gray-300');
    if (link.getAttribute('data-section') === currentSectionId) {
      link.classList.add('text-olive', 'font-bold');
      link.classList.remove('text-gray-600', 'dark:text-gray-300');
    }
  });
});

// 4. Menu System Data & Logic
const menuGrid = document.getElementById('menu-grid');
const searchInput = document.getElementById('menu-search');
const emptyState = document.getElementById('menu-empty-state');

let activeCategory = 'all';
let searchQuery = '';
let cart = [];

// Flatten menu data for easier searching and lookup
const flatMenu = [];
window.menuData.categories.forEach(cat => {
  cat.items.forEach(item => {
    flatMenu.push({
      ...item,
      category: cat.name,
      categoryImage: cat.categoryImage
    });
  });
});

// Image fallback handler to prevent broken icons
window.handleImageError = function (imgElement, categoryFallback) {
  if (imgElement.getAttribute('data-error-state') === 'category-fallback') {
    // Both dish and category images failed, use site-wide generic placeholder (logo.jpg)
    imgElement.src = 'logo.jpg';
    imgElement.onerror = null;
  } else {
    imgElement.setAttribute('data-error-state', 'category-fallback');
    imgElement.src = categoryFallback;
  }
};

// Render dynamic category filters
function updateCategoryTabsUI() {
  const categoryTabs = document.getElementById('category-tabs');
  if (!categoryTabs) return;
  const tabButtons = categoryTabs.querySelectorAll('.menu-tab-btn');
  tabButtons.forEach(btn => {
    const catName = btn.getAttribute('data-category');
    if (catName === activeCategory) {
      // Active: olive background, white text, subtle shadow, ring indicator
      btn.className = "menu-tab-btn px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-300 active bg-olive text-white shadow-md ring-2 ring-olive/40";
    } else {
      // Default: light background, dark text. Hover: olive green background, white text.
      btn.className = "menu-tab-btn px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-300 text-charcoal-dark dark:text-gray-200 bg-gray-200/60 dark:bg-neutral-800 hover:bg-olive hover:text-white dark:hover:bg-olive dark:hover:text-white";
    }
  });
}

function renderCategoryTabs() {
  const categoryTabs = document.getElementById('category-tabs');
  if (!categoryTabs) return;

  categoryTabs.innerHTML = `
    <button class="menu-tab-btn px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-300" data-category="all">
      All Items
    </button>
  ` + window.menuData.categories.map(cat => `
    <button class="menu-tab-btn px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-300" data-category="${cat.name}">
      ${cat.name}
    </button>
  `).join('');

  const tabButtons = categoryTabs.querySelectorAll('.menu-tab-btn');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      activeCategory = btn.getAttribute('data-category');
      updateCategoryTabsUI();
      renderMenu();
    });
  });

  updateCategoryTabsUI();
}

// Calculate totals
function calculateTotal() {
  return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

function getCartQuantity(itemName) {
  return cart
    .filter(item => item.name === itemName)
    .reduce((sum, item) => sum + item.quantity, 0);
}

// Render Menu Cards
function renderMenu() {
  if (!menuGrid) return;
  menuGrid.classList.add('active');
  menuGrid.innerHTML = '';

  const filteredData = flatMenu.filter(item => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.desc && item.desc.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  if (filteredData.length === 0) {
    emptyState.classList.remove('hidden');
    emptyState.classList.add('flex');
  } else {
    emptyState.classList.add('hidden');
    emptyState.classList.remove('flex');
  }

  filteredData.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = `stagger-item bg-white dark:bg-neutral-950 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 border border-gray-100 dark:border-neutral-900 flex flex-col justify-between group`;
    card.style.transitionDelay = `${index * 30}ms`;

    const vegIndicator = `<span class="flex items-center gap-1 text-[10px] text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2.5 py-1 rounded-full font-bold uppercase"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Veg</span>`;

    // Price Display
    let priceDisplay = '';
    const hasPortions = item.half !== undefined && item.full !== undefined;
    if (hasPortions) {
      priceDisplay = `<span class="text-sm font-semibold text-olive">Half ₹${item.half} · Full ₹${item.full}</span>`;
    } else {
      priceDisplay = `<span class="text-xl font-black text-olive">₹${item.price}</span>`;
    }

    // Action Button / Stepper
    const qty = getCartQuantity(item.name);
    let actionArea = '';
    if (qty > 0) {
      actionArea = `
        <div class="flex items-center bg-olive text-white rounded-xl overflow-hidden shadow-sm">
          <button onclick="handleDecrease('${item.name}')" class="px-3 py-2 hover:bg-olive-dark transition-colors font-bold text-sm" aria-label="Decrease Qty">-</button>
          <span class="px-2 font-bold text-sm min-w-[20px] text-center">${qty}</span>
          <button onclick="handleIncrease('${item.name}')" class="px-3 py-2 hover:bg-olive-dark transition-colors font-bold text-sm" aria-label="Increase Qty">+</button>
        </div>
      `;
    } else {
      actionArea = `
        <button onclick="handleIncrease('${item.name}')" class="p-2 bg-olive/10 text-olive hover:bg-olive hover:text-white rounded-xl transition-all" aria-label="Add to order">
          <i data-lucide="plus" class="w-4 h-4"></i>
        </button>
      `;
    }

    card.innerHTML = `
      <div class="relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-neutral-900">
        <span class="absolute top-4 right-4 z-10 bg-amber-500/90 text-neutral-950 text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">Pickup Only</span>
        <img src="${item.image || item.categoryImage}" onerror="handleImageError(this, '${item.categoryImage}')" alt="${item.name}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
      </div>
      <div class="p-6 flex flex-col flex-grow justify-between">
        <div>
          <div class="flex items-center justify-between gap-2 mb-2">
            ${vegIndicator}
            <span class="text-xs text-gray-400 capitalize">${item.category}</span>
          </div>
          <h3 class="font-bold font-heading text-lg text-neutral-900 dark:text-white group-hover:text-olive transition-colors duration-200">${item.name}</h3>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-2 line-clamp-2">${item.desc || ''}</p>
        </div>
        <div class="flex items-center justify-between border-t border-gray-100 dark:border-neutral-900/60 pt-4 mt-4">
          ${priceDisplay}
          ${actionArea}
        </div>
      </div>
    `;

    menuGrid.appendChild(card);
  });

  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
}

// Stepper Handlers
window.handleIncrease = function (itemName) {
  const item = flatMenu.find(i => i.name === itemName);
  if (!item) return;

  const hasPortions = item.half !== undefined && item.full !== undefined;
  if (hasPortions) {
    openPortionModal(item);
  } else {
    addToCart(item.name, 'Default', item.price);
  }
};

window.handleDecrease = function (itemName) {
  // If there are multiple sizes in the cart, remove the last one added
  const matches = cart.filter(i => i.name === itemName);
  if (matches.length === 0) return;

  // Decrease from the last item in the matches list
  const target = matches[matches.length - 1];
  removeFromCart(target.name, target.portion);
};

// Cart Logic
function addToCart(name, portion, price) {
  const existing = cart.find(i => i.name === name && i.portion === portion);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ name, portion, price, quantity: 1 });
  }
  updateCartUI();
}

function removeFromCart(name, portion) {
  const index = cart.findIndex(i => i.name === name && i.portion === portion);
  if (index !== -1) {
    cart[index].quantity--;
    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }
  }
  updateCartUI();
}

// Update Cart Panel & Badges
function updateCartUI() {
  renderMenu();

  const totalQty = cart.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = calculateTotal();

  // Update badges
  const badge = document.getElementById('order-badge');
  const toggleBadge = document.getElementById('cart-toggle-badge');
  const toggleBtn = document.getElementById('cart-toggle-btn');

  if (badge) badge.textContent = totalQty;
  if (toggleBadge) toggleBadge.textContent = totalQty;

  if (totalQty > 0) {
    if (toggleBtn) toggleBtn.classList.remove('hidden');
  } else {
    if (toggleBtn) toggleBtn.classList.add('hidden');
    closeCartPanel();
  }

  // Update items list
  const listContainer = document.getElementById('order-items-list');
  if (listContainer) {
    listContainer.innerHTML = '';
    if (cart.length === 0) {
      listContainer.innerHTML = `
        <div class="text-center py-8 text-gray-400">
          <p class="text-sm">Your pack is empty.</p>
        </div>
      `;
    } else {
      cart.forEach(item => {
        const itemRow = document.createElement('div');
        itemRow.className = 'flex items-center justify-between gap-4 py-2 border-b border-gray-50 dark:border-neutral-900/50 last:border-0';

        const portionLabel = item.portion !== 'Default' ? ` <span class="text-xs text-olive font-semibold bg-olive/5 dark:bg-olive/10 px-1.5 py-0.5 rounded">(${item.portion})</span>` : '';

        itemRow.innerHTML = `
          <div>
            <h4 class="text-sm font-bold text-neutral-800 dark:text-white">${item.name}${portionLabel}</h4>
            <span class="text-xs text-gray-400">₹${item.price} each</span>
          </div>
          <div class="flex items-center gap-3">
            <div class="flex items-center bg-gray-100 dark:bg-neutral-900 rounded-lg overflow-hidden border border-gray-200 dark:border-neutral-800">
              <button onclick="removeFromCart('${item.name}', '${item.portion}')" class="px-2.5 py-1 hover:bg-gray-200 dark:hover:bg-neutral-800 text-xs font-bold">-</button>
              <span class="px-2 text-xs font-bold text-neutral-800 dark:text-white">${item.quantity}</span>
              <button onclick="addToCart('${item.name}', '${item.portion}', ${item.price})" class="px-2.5 py-1 hover:bg-gray-200 dark:hover:bg-neutral-800 text-xs font-bold">+</button>
            </div>
            <span class="text-sm font-bold text-neutral-800 dark:text-white min-w-[50px] text-right">₹${item.price * item.quantity}</span>
          </div>
        `;
        listContainer.appendChild(itemRow);
      });
    }
  }

  // Update total prices
  const totalDisplay = document.getElementById('order-total-price');
  if (totalDisplay) {
    totalDisplay.textContent = `₹${totalPrice}`;
  }

  // Update contact form textarea if present
  const formItems = document.getElementById('items');
  if (formItems) {
    formItems.value = cart.map(i => {
      const portionStr = i.portion !== 'Default' ? ` (${i.portion})` : '';
      return `${i.name}${portionStr} x${i.quantity}`;
    }).join('\n');
  }
}

// Cart panel open/close
function openCartPanel() {
  const panel = document.getElementById('order-summary-panel');
  if (!panel) return;
  panel.classList.remove('pointer-events-none');
  panel.classList.remove('translate-y-12', 'opacity-0');
}

function closeCartPanel() {
  const panel = document.getElementById('order-summary-panel');
  if (!panel) return;
  panel.classList.add('pointer-events-none');
  panel.classList.add('translate-y-12', 'opacity-0');
}

// Attach cart event listeners
document.getElementById('cart-toggle-btn')?.addEventListener('click', openCartPanel);
document.getElementById('close-summary')?.addEventListener('click', closeCartPanel);

// Checkout triggers WhatsApp Order
function handleCheckout() {
  const name = document.getElementById('name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const date = document.getElementById('date').value;
  const time = document.getElementById('time').value;

  if (!name || !phone || !date || !time) {
    // Fill the items details in form first
    updateCartUI();
    // Scroll to contact form and show it
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
    // Focus first empty field
    if (!name) document.getElementById('name').focus();
    else if (!phone) document.getElementById('phone').focus();
    else if (!date) document.getElementById('date').focus();
    else if (!time) document.getElementById('time').focus();

    // Alert the user briefly
    alert('Please enter your pickup details to complete the WhatsApp Order.');
    return;
  }

  // If already filled, submit form directly
  document.getElementById('order-form').dispatchEvent(new Event('submit'));
}

document.getElementById('order-checkout-btn')?.addEventListener('click', handleCheckout);

document.getElementById('order-form')?.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = document.getElementById('name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const date = document.getElementById('date').value;
  const time = document.getElementById('time').value;
  const items = document.getElementById('items').value.trim();
  const instructions = document.getElementById('instructions').value.trim();

  // Programmatic validation check
  if (!name || !phone || !date || !time || !items) {
    alert('Please fill in all required fields.');
    return;
  }

  // Format order message (preserving structure)
  let message = `*New Order - Desi Craving*\n\n`;
  message += `*Name:* ${name}\n`;
  message += `*WhatsApp Number:* ${phone}\n`;
  message += `*Pickup Date:* ${date}\n`;
  message += `*Preferred Pickup Slot:* ${time}\n\n`;
  message += `*Order Items Details:*\n${items}\n\n`;
  message += `*Special Instructions:* ${instructions || 'None'}`;

  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/919045895290?text=${encodedMessage}`;

  // Redirect to WhatsApp synchronously to avoid iOS popup blockers
  window.location.href = whatsappUrl;
});

// Portion Modal Controller
let currentPortionItem = null;

function openPortionModal(item) {
  currentPortionItem = item;
  const modal = document.getElementById('portion-modal');
  const title = document.getElementById('portion-modal-title');
  const optionsContainer = document.getElementById('portion-options');

  if (!modal || !title || !optionsContainer) return;

  title.textContent = `Portion for ${item.name}`;

  optionsContainer.innerHTML = `
    <label class="flex items-center justify-between p-4 rounded-2xl border border-gray-250 dark:border-neutral-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-neutral-850 transition-colors">
      <div class="flex items-center gap-3">
        <input type="radio" name="portion-choice" value="Half" checked class="w-4 h-4 text-olive focus:ring-olive border-gray-300">
        <span class="text-sm font-semibold text-neutral-800 dark:text-white">Half Portion</span>
      </div>
      <span class="text-sm font-bold text-olive">₹${item.half}</span>
    </label>
    <label class="flex items-center justify-between p-4 rounded-2xl border border-gray-250 dark:border-neutral-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-neutral-850 transition-colors">
      <div class="flex items-center gap-3">
        <input type="radio" name="portion-choice" value="Full" class="w-4 h-4 text-olive focus:ring-olive border-gray-300">
        <span class="text-sm font-semibold text-neutral-800 dark:text-white">Full Portion</span>
      </div>
      <span class="text-sm font-bold text-olive">₹${item.full}</span>
    </label>
  `;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  setTimeout(() => {
    modal.classList.remove('opacity-0');
    modal.querySelector('.bg-white, .dark\\:bg-neutral-900').classList.remove('scale-95');
  }, 10);
}

function closePortionModal() {
  const modal = document.getElementById('portion-modal');
  if (!modal) return;
  modal.classList.add('opacity-0');
  modal.querySelector('.bg-white, .dark\\:bg-neutral-900').classList.add('scale-95');
  setTimeout(() => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    currentPortionItem = null;
  }, 300);
}

document.getElementById('portion-modal-cancel')?.addEventListener('click', closePortionModal);
document.getElementById('portion-modal-confirm')?.addEventListener('click', () => {
  const selectedRadio = document.querySelector('input[name="portion-choice"]:checked');
  if (selectedRadio && currentPortionItem) {
    const size = selectedRadio.value;
    const price = size === 'Half' ? currentPortionItem.half : currentPortionItem.full;
    addToCart(currentPortionItem.name, size, price);
    closePortionModal();
    openCartPanel();
  }
});

// Search input handling
searchInput?.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderMenu();
});

// Initialize Category Tabs & Menu
renderCategoryTabs();
renderMenu();

// 5. Google Reviews Slider Carousel Data & Loop
const reviewsData = [
  { name: "Rahul Semwal", initial: "RS", rating: 5, quote: "Desi Craving thalis are a lifesaver. The Paneer Sabji literally tasted like my mother cooked it. Highly hygienic packing." },
  { name: "Pooja Dobhal", initial: "PD", rating: 5, quote: "Excellent hygiene standards and delicious homemade Kheer. Shamli has finally got a premium cloud kitchen!" },
  { name: "Amit Negi", initial: "AN", rating: 5, quote: "Highly recommend the budget mini thali. Super affordable and tastes amazing. Their parathas are extremely soft." },
  { name: "Sneha Rawat", initial: "SR", rating: 4, quote: "I pre-booked a bulk office lunch box set for 15 colleagues. Everyone appreciated the fresh quality and clean pickup experience." },
  { name: "Vikram Raturi", initial: "VR", rating: 5, quote: "Best home-made Poha in Shamli! The peanuts addition is healthy and unique. Friendly kitchen support." }
];

const reviewsCarousel = document.getElementById('reviews-carousel');
reviewsData.forEach(rev => {
  const card = document.createElement('div');
  card.className = `snap-start shrink-0 w-80 md:w-96 bg-white dark:bg-neutral-950 p-8 rounded-3xl border border-gray-100 dark:border-neutral-900 shadow-sm flex flex-col justify-between`;

  let stars = '';
  for (let i = 0; i < 5; i++) {
    stars += `<i data-lucide="star" class="w-4 h-4 fill-current ${i < rev.rating ? 'text-amber-400' : 'text-gray-200'}"></i>`;
  }

  card.innerHTML = `
    <div>
      <div class="flex text-amber-400 gap-0.5 mb-4">
        ${stars}
      </div>
      <p class="text-sm text-gray-600 dark:text-gray-300 italic leading-relaxed">"${rev.quote}"</p>
    </div>
    <div class="flex items-center gap-4 mt-6 border-t border-gray-50 dark:border-neutral-900/50 pt-4">
      <div class="w-10 h-10 rounded-full bg-olive/10 text-olive flex items-center justify-center font-bold text-sm shrink-0">
        ${rev.initial}
      </div>
      <div>
        <h4 class="font-bold text-sm text-neutral-800 dark:text-white">${rev.name}</h4>
        <p class="text-[10px] text-gray-400 flex items-center gap-1"><i data-lucide="shield-check" class="w-3 h-3 text-emerald-500"></i> Verified Patron</p>
      </div>
    </div>
  `;
  reviewsCarousel.appendChild(card);
});

const prevBtn = document.getElementById('carousel-prev');
const nextBtn = document.getElementById('carousel-next');

prevBtn.addEventListener('click', () => {
  reviewsCarousel.scrollBy({ left: -320, behavior: 'smooth' });
});

nextBtn.addEventListener('click', () => {
  reviewsCarousel.scrollBy({ left: 320, behavior: 'smooth' });
});

// 6. Gallery Lightbox Modal Viewer
const galleryGrid = document.getElementById('gallery-grid');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.getElementById('lightbox-close');
const lightboxPrev = document.getElementById('lightbox-prev');
const lightboxNext = document.getElementById('lightbox-next');

const galleryCards = document.querySelectorAll('#gallery-grid > div');
const galleryImages = Array.from(document.querySelectorAll('#gallery-grid img'));
let currentImageIndex = 0;

galleryCards.forEach((card, index) => {
  card.addEventListener('click', () => {
    currentImageIndex = index;
    openLightbox(galleryImages[index].src, galleryImages[index].alt);
  });
});

function openLightbox(src, alt) {
  lightboxImg.src = src;
  lightboxCaption.textContent = alt;
  lightbox.classList.remove('hidden');
  lightbox.classList.add('flex');
  setTimeout(() => {
    lightbox.classList.remove('opacity-0');
  }, 10);
}

function closeLightbox() {
  lightbox.classList.add('opacity-0');
  setTimeout(() => {
    lightbox.classList.add('hidden');
    lightbox.classList.remove('flex');
  }, 300);
}

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

lightboxPrev.addEventListener('click', () => {
  currentImageIndex = (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;
  const targetImg = galleryImages[currentImageIndex];
  lightboxImg.src = targetImg.src;
  lightboxCaption.textContent = targetImg.alt;
});

lightboxNext.addEventListener('click', () => {
  currentImageIndex = (currentImageIndex + 1) % galleryImages.length;
  const targetImg = galleryImages[currentImageIndex];
  lightboxImg.src = targetImg.src;
  lightboxCaption.textContent = targetImg.alt;
});

// Keyboard navigation support for lightbox
window.addEventListener('keydown', (e) => {
  if (lightbox.classList.contains('flex')) {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') lightboxPrev.click();
    if (e.key === 'ArrowRight') lightboxNext.click();
  }
});

// 7. Scroll-Triggered Reveal Animations using Intersection Observer
const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .stagger-group');

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active');
      // If we only want to animate once:
      observer.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.15,
  rootMargin: '0px 0px -50px 0px'
});

revealElements.forEach(elem => {
  revealObserver.observe(elem);
});

// 8. Animated Counters for Stats
function initCounters() {
  const counterElements = document.querySelectorAll('.count-up');

  const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseFloat(entry.target.getAttribute('data-target'));
        const isDecimal = target % 1 !== 0;
        let count = 0;
        const duration = 1500; // ms
        const stepTime = 15;
        const increment = target / (duration / stepTime);

        const timer = setInterval(() => {
          count += increment;
          if (count >= target) {
            clearInterval(timer);
            entry.target.textContent = target;
          } else {
            entry.target.textContent = isDecimal ? count.toFixed(1) : Math.floor(count);
          }
        }, stepTime);

        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counterElements.forEach(counter => {
    counterObserver.observe(counter);
  });
}


