/* Trạng thái hiển thị thực đơn 2 tầng:
   viewMode = "groups" (5 ô nhóm đại diện Best-Seller) | "category" (món của 1 nhóm) | "search" (tìm toàn thực đơn) */
let viewMode = "groups";
let activeCategory = "";
let searchKeyword = "";
let activePromoFilter = ""; // Khi bấm chọn mã từ modal ưu đãi, có thể lọc theo nhóm áp dụng của mã
let selectedProduct = null;
let modalQty = 1;

function getCartCount(cart) {
  return cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
}

function getCartSubtotal(cart) {
  return cart.reduce((sum, item) => sum + (Number(item.unitPrice) || 0) * (Number(item.qty) || 0), 0);
}

function syncHeaderAndBar() {
  const store = getStoreData();
  const count = getCartCount(store.cart);
  const subtotal = getCartSubtotal(store.cart);

  const headerCountEl = document.getElementById("headerCartCount");
  if (headerCountEl) headerCountEl.textContent = count;

  const bar = document.getElementById("floatingCartBar");
  const barCountEl = document.getElementById("barItemCount");
  const barSubtotalEl = document.getElementById("barSubtotal");

  if (bar && barCountEl && barSubtotalEl) {
    barCountEl.textContent = count;
    barSubtotalEl.textContent = formatVND(subtotal);
    bar.classList.toggle("is-hidden", count === 0);
  }
}

function getRepresentativeForCategory(products, category) {
  const list = products.filter((p) => p.category === category);
  return list.find((p) => Boolean(p.bestSeller)) || list[0] || null;
}

function createCategoryGroupCardHTML(category, repProduct, totalCount) {
  const thumb = repProduct ? repProduct.image : IMG.milkTea;
  const repName = repProduct ? repProduct.name : category;
  const repPrice = repProduct ? formatVND(repProduct.price) : "";

  return `
    <button type="button" class="group-card" onclick="openCategoryView('${category.replace(/'/g, "\\'")}')">
      <div class="product-thumb-wrap">
        <img src="${thumb}" alt="${repName}" loading="lazy" />
        <span class="hot-badge">Best-Seller nhóm</span>
      </div>
      <div class="product-body">
        <span class="badge-cat">${category} • ${totalCount} món</span>
        <h3 class="product-title">${category}</h3>
        <p class="product-desc">Đại diện: <strong>${repName}</strong>${repPrice ? ` (${repPrice})` : ""}</p>
        <div class="group-card-foot">Bấm để xem ${totalCount} món →</div>
      </div>
    </button>
  `;
}

function createProductCardHTML(product) {
  return `
    <article class="product-card">
      <div class="product-thumb-wrap">
        <img src="${product.image}" alt="${product.name}" loading="lazy" />
        ${product.bestSeller ? '<span class="hot-badge">Best-Seller</span>' : ""}
      </div>
      <div class="product-body">
        <span class="badge-cat">${product.category}</span>
        <h3 class="product-title">${product.name}</h3>
        <p class="product-desc">${product.desc || ""}</p>
        <div class="product-foot">
          <span class="product-price">${formatVND(product.price)}</span>
          <button type="button" class="btn btn-primary btn-sm" onclick="openCustomizeModal('${product.id}')">
            + Chọn món
          </button>
        </div>
      </div>
    </article>
  `;
}

function syncTabsActive() {
  const tabsWrap = document.getElementById("categoryTabs");
  if (!tabsWrap) return;

  tabsWrap.querySelectorAll(".cat-btn").forEach((btn) => {
    const isGroupTab = btn.dataset.view === "groups";
    const isCatTab = btn.dataset.category && btn.dataset.category === activeCategory;
    const active =
      (viewMode === "groups" && isGroupTab) ||
      (viewMode === "category" && isCatTab);
    btn.classList.toggle("active", Boolean(active));
  });
}

function renderActivePromoBanner() {
  const banner = document.getElementById("activePromoBanner");
  const badge = document.getElementById("activePromoBadge");
  const text = document.getElementById("activePromoText");
  if (!banner || !badge || !text) return;

  const store = getStoreData();
  const code = (store.promoCode || "").trim().toUpperCase();
  const promo = PROMO_CODES[code];

  if (!promo) {
    banner.style.display = "none";
    return;
  }

  banner.style.display = "";
  badge.textContent = promo.code;
  text.textContent = `${promo.title} — ${promo.condition}`;
}

function renderHomeMenu() {
  const bestSellerGrid = document.getElementById("bestSellerGrid");
  const menuGrid = document.getElementById("menuGrid");
  if (!bestSellerGrid || !menuGrid) return;

  const { products } = getStoreData();
  const titleEl = document.getElementById("menuSectionTitle");
  const subEl = document.getElementById("menuSectionSub");
  const subbar = document.getElementById("groupSubbar");
  const countLabel = document.getElementById("currentGroupCount");

  const hotList = products.filter((p) => Boolean(p.bestSeller));
  bestSellerGrid.innerHTML = hotList.length
    ? hotList.map(createProductCardHTML).join("")
    : `<p class="empty-state">Chưa có món Best-Seller nào.</p>`;

  renderActivePromoBanner();
  syncTabsActive();

  // Đang tìm kiếm trên toàn thực đơn
  if (viewMode === "search" && searchKeyword) {
    if (subbar) subbar.style.display = "flex";
    if (titleEl) titleEl.textContent = `Kết quả tìm kiếm: "${searchKeyword}"`;
    if (subEl) subEl.textContent = "Đang tìm trên toàn bộ thực đơn XueXue.";

    const matched = products.filter((p) =>
      p.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      p.category.toLowerCase().includes(searchKeyword.toLowerCase())
    );

    if (countLabel) countLabel.textContent = `${matched.length} món phù hợp`;
    menuGrid.innerHTML = matched.length
      ? matched.map(createProductCardHTML).join("")
      : `<p class="empty-state">Không tìm thấy món nào khớp với "${searchKeyword}".</p>`;
    return;
  }

  // Đang xem 5 ô nhóm đại diện Best-Seller
  if (viewMode === "groups") {
    if (subbar) subbar.style.display = "none";
    if (titleEl) titleEl.textContent = "5 nhóm món tại XueXue";
    if (subEl) subEl.textContent = "Bấm vào 1 ô nhóm đại diện để xem đầy đủ món trong nhóm.";

    const promoObj = activePromoFilter ? PROMO_CODES[activePromoFilter] : null;
    const groupsToShow = promoObj && Array.isArray(promoObj.categories)
      ? CATEGORY_ORDER.filter((cat) => promoObj.categories.includes(cat))
      : CATEGORY_ORDER;

    menuGrid.innerHTML = groupsToShow
      .map((cat) => {
        const itemsInCat = products.filter((p) => p.category === cat);
        const rep = getRepresentativeForCategory(products, cat);
        return createCategoryGroupCardHTML(cat, rep, itemsInCat.length);
      })
      .join("");
    return;
  }

  // Đang xem danh sách món của 1 nhóm cụ thể
  const catName = activeCategory || CATEGORY_ORDER[0];
  if (subbar) subbar.style.display = "flex";
  if (titleEl) titleEl.textContent = `Nhóm: ${catName}`;
  if (subEl) subEl.textContent = "Bấm + Chọn món để chọn size, đường, đá, topping và chốt lên giỏ hàng.";

  const catItems = products.filter((p) => p.category === catName);
  if (countLabel) countLabel.textContent = `Hiển thị ${catItems.length} món`;

  menuGrid.innerHTML = catItems.length
    ? catItems.map(createProductCardHTML).join("")
    : `<p class="empty-state">Nhóm này chưa có món nào.</p>`;
}

function openCategoryView(categoryName, shouldScroll = false) {
  viewMode = "category";
  activeCategory = categoryName;
  searchKeyword = "";
  const searchInput = document.getElementById("searchInput");
  if (searchInput) searchInput.value = "";

  renderHomeMenu();

  if (shouldScroll) {
    const sec = document.getElementById("menu-section");
    if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function openGroupsView(shouldScroll = false) {
  viewMode = "groups";
  activeCategory = "";
  searchKeyword = "";
  const searchInput = document.getElementById("searchInput");
  if (searchInput) searchInput.value = "";

  renderHomeMenu();

  if (shouldScroll) {
    const sec = document.getElementById("menu-section");
    if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

/* Modal Mã ưu đãi toàn hệ thống */
function renderPromoModalList() {
  const container = document.getElementById("promoListContainer");
  if (!container) return;

  const store = getStoreData();
  const currentCode = (store.promoCode || "").trim().toUpperCase();

  container.innerHTML = Object.values(PROMO_CODES)
    .map((p) => {
      const isSelected = currentCode === p.code;
      return `
        <div class="promo-card-item ${isSelected ? "is-selected" : ""}">
          <div>
            <span class="promo-code-tag">${p.code}</span>
            <div class="promo-card-title">${p.title}</div>
            <p class="promo-card-cond">${p.condition}</p>
          </div>
          <button
            type="button"
            class="btn ${isSelected ? "btn-secondary" : "btn-primary"} btn-sm"
            onclick="selectPromoAndJump('${p.code}')"
          >
            ${isSelected ? "Đang chọn • Xem món" : "Áp dụng & xem món"}
          </button>
        </div>
      `;
    })
    .join("");
}

function openPromoModal() {
  renderPromoModalList();
  const modal = document.getElementById("promoModal");
  if (modal) modal.classList.add("is-open");
}

function closePromoModal() {
  const modal = document.getElementById("promoModal");
  if (modal) modal.classList.remove("is-open");
}

function selectPromoAndJump(code) {
  const upper = (code || "").trim().toUpperCase();
  const promo = PROMO_CODES[upper];
  if (!promo) return;

  // Chống cộng dồn mã: ghi đè trực tiếp 1 mã duy nhất
  const store = getStoreData();
  store.promoCode = upper;
  saveStoreData(store);

  activePromoFilter = upper;
  viewMode = "groups";
  activeCategory = "";
  searchKeyword = "";
  const searchInput = document.getElementById("searchInput");
  if (searchInput) searchInput.value = "";

  closePromoModal();
  renderHomeMenu();

  const sec = document.getElementById("menu-section");
  if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* Modal tùy chỉnh ly */
function calculateModalUnitPrice() {
  if (!selectedProduct) return 0;
  const checkedSize = document.querySelector('#customizeForm input[name="size"]:checked');
  const sizeAdd = checkedSize ? Number(checkedSize.dataset.price) || 0 : 0;

  let toppingAdd = 0;
  document.querySelectorAll('#toppingList input[type="checkbox"]:checked').forEach((cb) => {
    toppingAdd += Number(cb.dataset.price) || 0;
  });

  return (Number(selectedProduct.price) || 0) + sizeAdd + toppingAdd;
}

function updateModalTotalDisplay() {
  const totalEl = document.getElementById("modalTotalPrice");
  const qtyEl = document.getElementById("modalQtyValue");
  if (!totalEl || !qtyEl) return;

  qtyEl.textContent = modalQty;
  totalEl.textContent = formatVND(calculateModalUnitPrice() * modalQty);
}

function openCustomizeModal(productId) {
  const { products } = getStoreData();
  const prod = products.find((p) => p.id === productId);
  if (!prod) return;

  selectedProduct = prod;
  modalQty = 1;

  document.getElementById("modalImg").src = prod.image;
  document.getElementById("modalImg").alt = prod.name;
  document.getElementById("modalCategory").textContent = prod.category;
  document.getElementById("modalTitle").textContent = prod.name;
  document.getElementById("modalDesc").textContent = prod.desc || "";
  document.getElementById("sugarSelect").value = "70% Đường";
  document.getElementById("iceSelect").value = "Ít đá";
  document.getElementById("itemNoteInput").value = "";

  const sizeM = document.querySelector('#customizeForm input[name="size"][value="M"]');
  if (sizeM) sizeM.checked = true;

  const toppingList = document.getElementById("toppingList");
  toppingList.innerHTML = TOPPING_OPTIONS.map(
    (t) => `
      <label class="topping-item">
        <span>
          <input type="checkbox" value="${t.id}" data-name="${t.name}" data-price="${t.price}" />
          ${t.name}
        </span>
        <span>+${formatVND(t.price)}</span>
      </label>
    `
  ).join("");

  toppingList.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener("change", updateModalTotalDisplay);
  });

  updateModalTotalDisplay();
  document.getElementById("customizeModal").classList.add("is-open");
}

function closeCustomizeModal() {
  const modal = document.getElementById("customizeModal");
  if (modal) modal.classList.remove("is-open");
  selectedProduct = null;
}

function setupHomeEvents() {
  const bannerMenuBtn = document.getElementById("bannerMenuBtn");
  if (bannerMenuBtn) {
    bannerMenuBtn.addEventListener("click", () => {
      openGroupsView(true);
    });
  }

  const bannerPromoBtn = document.getElementById("bannerPromoBtn");
  if (bannerPromoBtn) {
    bannerPromoBtn.addEventListener("click", openPromoModal);
  }

  const closePromoBtn = document.getElementById("closePromoModalBtn");
  const promoModal = document.getElementById("promoModal");
  if (closePromoBtn) closePromoBtn.addEventListener("click", closePromoModal);
  if (promoModal) {
    promoModal.addEventListener("click", (e) => {
      if (e.target === promoModal) closePromoModal();
    });
  }

  const clearPromoFilterBtn = document.getElementById("clearPromoFilterBtn");
  if (clearPromoFilterBtn) {
    clearPromoFilterBtn.addEventListener("click", () => {
      const store = getStoreData();
      store.promoCode = "";
      saveStoreData(store);
      activePromoFilter = "";
      renderHomeMenu();
    });
  }

  const tabsWrap = document.getElementById("categoryTabs");
  if (tabsWrap) {
    tabsWrap.addEventListener("click", (e) => {
      const btn = e.target.closest(".cat-btn");
      if (!btn) return;
      if (btn.dataset.view === "groups") {
        openGroupsView(false);
      } else if (btn.dataset.category) {
        openCategoryView(btn.dataset.category, false);
      }
    });
  }

  const backToGroupsBtn = document.getElementById("backToGroupsBtn");
  if (backToGroupsBtn) {
    backToGroupsBtn.addEventListener("click", () => openGroupsView(false));
  }

  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchKeyword = e.target.value.trim();
      if (searchKeyword) {
        viewMode = "search";
      } else {
        viewMode = activeCategory ? "category" : "groups";
      }
      renderHomeMenu();
    });
  }

  const closeBtn = document.getElementById("closeModalBtn");
  const modal = document.getElementById("customizeModal");
  if (closeBtn) closeBtn.addEventListener("click", closeCustomizeModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeCustomizeModal();
    });
  }

  document.querySelectorAll('#customizeForm input[name="size"]').forEach((radio) => {
    radio.addEventListener("change", updateModalTotalDisplay);
  });

  const minusBtn = document.getElementById("qtyMinusBtn");
  const plusBtn = document.getElementById("qtyPlusBtn");
  if (minusBtn) {
    minusBtn.addEventListener("click", () => {
      if (modalQty > 1) {
        modalQty -= 1;
        updateModalTotalDisplay();
      }
    });
  }
  if (plusBtn) {
    plusBtn.addEventListener("click", () => {
      modalQty += 1;
      updateModalTotalDisplay();
    });
  }

  const form = document.getElementById("customizeForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!selectedProduct) return;

      const checkedSize = document.querySelector('#customizeForm input[name="size"]:checked');
      const sizeName = checkedSize ? checkedSize.value : "M";
      const sugar = document.getElementById("sugarSelect").value;
      const ice = document.getElementById("iceSelect").value;
      const itemNote = document.getElementById("itemNoteInput").value.trim();

      const toppings = [];
      document.querySelectorAll('#toppingList input[type="checkbox"]:checked').forEach((cb) => {
        toppings.push(cb.dataset.name);
      });

      const unitPrice = calculateModalUnitPrice();
      const store = getStoreData();

      store.cart.push({
        lineId: "line-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
        productId: selectedProduct.id,
        name: selectedProduct.name,
        size: sizeName,
        sugar,
        ice,
        toppings,
        note: itemNote,
        unitPrice,
        qty: modalQty
      });

      saveStoreData(store);
      closeCustomizeModal();
      syncHeaderAndBar();
    });
  }
}

/* --- Trang Checkout --- */
function getSelectedOrderType() {
  const checked = document.querySelector('input[name="orderType"]:checked');
  return checked ? checked.value : "";
}

function syncOrderTypeFields() {
  const orderType = getSelectedOrderType();
  const hasSelection = orderType === "counter" || orderType === "delivery";
  const isDelivery = orderType === "delivery";

  const hintEl = document.getElementById("orderTypeHint");
  const detailsSection = document.getElementById("orderDetailsSection");
  const deliveryFields = document.getElementById("deliveryFields");
  const nameInput = document.getElementById("customerName");
  const phoneInput = document.getElementById("customerPhone");
  const addressInput = document.getElementById("customerAddress");

  if (hintEl) {
    hintEl.style.display = hasSelection ? "none" : "";
  }
  if (detailsSection) {
    detailsSection.style.display = hasSelection ? "" : "none";
  }
  if (deliveryFields) {
    deliveryFields.style.display = isDelivery ? "" : "none";
  }

  [nameInput, phoneInput, addressInput].forEach((input) => {
    if (!input) return;
    input.required = isDelivery;
    if (!isDelivery) input.value = "";
  });
}

function computePricing(store) {
  const subtotal = getCartSubtotal(store.cart);
  const totalQty = getCartCount(store.cart);
  const isDelivery = getSelectedOrderType() === "delivery";
  const shipping = subtotal > 0 && isDelivery ? 15000 : 0;

  let discount = 0;
  let statusText = "";
  let statusType = "";

  const code = (store.promoCode || "").trim().toUpperCase();
  const promo = PROMO_CODES[code];

  if (!code) {
    return { subtotal, shipping, discount: 0, total: Math.max(0, subtotal + shipping), code: "", promo: null, statusText, statusType };
  }

  if (!promo) {
    return {
      subtotal,
      shipping,
      discount: 0,
      total: Math.max(0, subtotal + shipping),
      code,
      promo: null,
      statusText: `Mã "${code}" không tồn tại.`,
      statusType: "err"
    };
  }

  if (subtotal <= 0) {
    return {
      subtotal,
      shipping,
      discount: 0,
      total: 0,
      code,
      promo,
      statusText: `Đã chọn ${promo.code} — thêm món vào giỏ để tính ưu đãi.`,
      statusType: "ok"
    };
  }

  if (promo.deliveryOnly && !isDelivery) {
    return {
      subtotal,
      shipping,
      discount: 0,
      total: Math.max(0, subtotal + shipping),
      code,
      promo,
      statusText: `${promo.code} chỉ áp dụng cho hình thức Mua mang về.`,
      statusType: "err"
    };
  }

  if (promo.type === "buy5get1_69k") {
    if (totalQty >= 6) {
      // Mở rộng từng ly theo đơn giá để tìm giá ly cao nhất trong giỏ (trần 69.000đ)
      const expandedPrices = [];
      store.cart.forEach((item) => {
        const q = Number(item.qty) || 0;
        const p = Number(item.unitPrice) || 0;
        for (let i = 0; i < q; i++) expandedPrices.push(p);
      });
      const maxCupPrice = expandedPrices.length ? Math.max(...expandedPrices) : 0;
      discount = Math.min(maxCupPrice, promo.maxGiftValue || 69000);
      statusText = `Áp dụng ${promo.code}: Đủ ${totalQty} ly, tặng 1 ly tối đa 69.000đ (−${formatVND(discount)}).`;
      statusType = "ok";
    } else if (totalQty === 5) {
      statusText = `Đã có 5 ly — chọn thêm 1 ly nữa để hệ thống trừ tiền ly tặng (tối đa 69.000đ).`;
      statusType = "err";
    } else {
      statusText = `Cần ít nhất 6 ly (5 mua + 1 tặng tối đa 69.000đ); hiện có ${totalQty} ly.`;
      statusType = "err";
    }
  } else if (promo.type === "percent") {
    const minSub = promo.minSubtotal || 0;
    if (subtotal < minSub) {
      statusText = `Đơn tối thiểu ${formatVND(minSub)} mới áp dụng ${promo.code} (hiện ${formatVND(subtotal)}).`;
      statusType = "err";
    } else {
      discount = Math.min(Math.round(subtotal * promo.value), promo.maxDiscount || subtotal);
      statusText = `Áp dụng ${promo.code}: Giảm ${formatVND(discount)} (tối đa ${formatVND(promo.maxDiscount)}).`;
      statusType = "ok";
    }
  }

  const total = Math.max(0, subtotal + shipping - discount);
  return { subtotal, shipping, discount, total, code, promo, statusText, statusType };
}

function renderCheckoutPage() {
  const container = document.getElementById("cartItemsContainer");
  if (!container) return;

  const store = getStoreData();
  const countEl = document.getElementById("checkoutItemCount");
  if (countEl) countEl.textContent = getCartCount(store.cart);

  if (!store.cart.length) {
    container.innerHTML = `
      <div class="empty-state">
        <p>Giỏ hàng của bạn đang trống.</p>
        <a href="./index.html" class="btn btn-primary btn-sm">Quay lại chọn món</a>
      </div>
    `;
  } else {
    container.innerHTML = store.cart
      .map((item) => {
        const parts = [`Size ${item.size}`, item.sugar, item.ice];
        if (item.toppings && item.toppings.length) {
          parts.push("Topping: " + item.toppings.join(", "));
        }
        if (item.note) {
          parts.push("Ghi chú: " + item.note);
        }

        return `
          <div class="cart-item-row">
            <div>
              <h3 class="cart-item-title">${item.name}</h3>
              <p class="cart-item-meta">${parts.join(" • ")}</p>
            </div>
            <div class="cart-item-actions">
              <strong>${formatVND(item.unitPrice * item.qty)}</strong>
              <div class="cart-controls-inline">
                <button type="button" class="qty-btn" onclick="changeCartQty('${item.lineId}', -1)">−</button>
                <span>${item.qty}</span>
                <button type="button" class="qty-btn" onclick="changeCartQty('${item.lineId}', 1)">+</button>
              </div>
              <button type="button" class="btn-remove-link" onclick="removeCartItem('${item.lineId}')">Xóa</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  const promoInput = document.getElementById("promoInput");
  const promoMsg = document.getElementById("promoMessage");
  const pricing = computePricing(store);

  if (promoInput && store.promoCode) {
    promoInput.value = store.promoCode;
  }

  if (promoMsg) {
    promoMsg.textContent = pricing.statusText || "";
    promoMsg.className = pricing.statusType ? `promo-msg ${pricing.statusType}` : "promo-msg";
  }

  document.getElementById("summarySubtotal").textContent = formatVND(pricing.subtotal);
  document.getElementById("summaryShipping").textContent = formatVND(pricing.shipping);
  document.getElementById("summaryDiscount").textContent = "−" + formatVND(pricing.discount);
  document.getElementById("summaryTotal").textContent = formatVND(pricing.total);
}

function changeCartQty(lineId, delta) {
  const store = getStoreData();
  const idx = store.cart.findIndex((i) => i.lineId === lineId);
  if (idx === -1) return;

  const nextQty = (Number(store.cart[idx].qty) || 1) + delta;
  if (nextQty <= 0) {
    store.cart.splice(idx, 1);
  } else {
    store.cart[idx].qty = nextQty;
  }

  saveStoreData(store);
  renderCheckoutPage();
  syncHeaderAndBar();
}

function removeCartItem(lineId) {
  const store = getStoreData();
  store.cart = store.cart.filter((i) => i.lineId !== lineId);
  saveStoreData(store);
  renderCheckoutPage();
  syncHeaderAndBar();
}

function setupCheckoutEvents() {
  const applyPromoBtn = document.getElementById("applyPromoBtn");
  if (applyPromoBtn) {
    applyPromoBtn.addEventListener("click", () => {
      const input = document.getElementById("promoInput");
      const store = getStoreData();
      store.promoCode = (input.value || "").trim().toUpperCase();
      saveStoreData(store);
      renderCheckoutPage();
    });
  }

  const clearBtn = document.getElementById("clearCartBtn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      const store = getStoreData();
      store.cart = [];
      store.promoCode = "";
      saveStoreData(store);
      const promoInput = document.getElementById("promoInput");
      if (promoInput) promoInput.value = "";
      renderCheckoutPage();
      syncHeaderAndBar();
    });
  }

  document.querySelectorAll('input[name="orderType"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      const feedbackEl = document.getElementById("orderFeedback");
      if (feedbackEl) {
        feedbackEl.textContent = "";
        feedbackEl.className = "order-feedback";
      }
      syncOrderTypeFields();
      renderCheckoutPage();
    });
  });
  syncOrderTypeFields();

  const orderForm = document.getElementById("orderForm");
  if (orderForm) {
    orderForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const feedbackEl = document.getElementById("orderFeedback");
      const submitBtn = document.getElementById("submitOrderBtn");
      const store = getStoreData();

      if (!store.cart.length) {
        feedbackEl.textContent = "Giỏ hàng đang trống, hãy chọn ít nhất 1 món trước khi đặt.";
        feedbackEl.className = "order-feedback err";
        return;
      }

      const orderType = getSelectedOrderType();
      if (!orderType) {
        feedbackEl.textContent = "Vui lòng chọn Mua tại quầy hoặc Mua mang về.";
        feedbackEl.className = "order-feedback err";
        return;
      }

      const isDelivery = orderType === "delivery";
      const channelLabel = isDelivery ? "Mua mang về" : "Mua tại quầy";

      const customerName = isDelivery
        ? document.getElementById("customerName").value.trim()
        : "Khách mua tại quầy";
      const phone = isDelivery ? document.getElementById("customerPhone").value.trim() : "";
      const address = isDelivery
        ? document.getElementById("customerAddress").value.trim()
        : "Mua tại quầy";
      const paymentMethod = document.getElementById("paymentMethod").value;
      const note = document.getElementById("orderNote").value.trim();
      const pricing = computePricing(store);

      const itemsSummary = store.cart
        .map((i) => {
          const extras = [i.size, i.sugar, i.ice, ...(i.toppings || [])].join("/");
          return `${i.qty}x ${i.name} (${extras})`;
        })
        .join(" | ");

      const fullNote = [channelLabel, paymentMethod, note].filter(Boolean).join(" — ");

      const payload = {
        action: "createOrder",
        time: new Date().toLocaleString("vi-VN"),
        orderType: channelLabel,
        customerName,
        phone,
        address,
        paymentMethod,
        promoCode: pricing.code || "",
        itemsSummary,
        total: pricing.total,
        note: fullNote
      };

      submitBtn.disabled = true;
      submitBtn.textContent = "Đang gửi đơn...";
      feedbackEl.textContent = "";
      feedbackEl.className = "order-feedback";

      try {
        await fetch(XUEXUE_ORDER_WEBHOOK, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload)
        });

        store.cart = [];
        store.promoCode = "";
        saveStoreData(store);
        orderForm.reset();
        syncOrderTypeFields();
        const promoInput = document.getElementById("promoInput");
        if (promoInput) promoInput.value = "";

        renderCheckoutPage();
        syncHeaderAndBar();

        feedbackEl.textContent = `Tạo đơn (${channelLabel}) thành công! Thanh toán: ${paymentMethod}.`;
        feedbackEl.className = "order-feedback ok";
      } catch (err) {
        feedbackEl.textContent = "Không gửi được đơn lúc này. Kiểm tra kết nối mạng rồi thử lại nhé.";
        feedbackEl.className = "order-feedback err";
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Xác nhận đơn hàng";
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  syncHeaderAndBar();
  renderHomeMenu();
  renderCheckoutPage();
  setupHomeEvents();
  setupCheckoutEvents();
});