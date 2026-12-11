(function ($) {
  "use strict";

  // =========================================================
  // 1. Menu Catalog (used for Search Modal across all pages)
  // =========================================================
  var MENU_CATALOG = [
    { id: "pizza-margherita", name: "Truffle Margherita Pizza", category: "pizza", price: 20, image: "images/f1.png", desc: "San Marzano tomato, fior di latte mozzarella, fresh basil & truffle oil." },
    { id: "burger-wagyu", name: "Double Smash Burger", category: "burger", price: 15, image: "images/f2.png", desc: "Double seared beef patties, aged cheddar, caramelized onions & house sauce." },
    { id: "pizza-pepperoni", name: "Hot Honey Pepperoni", category: "pizza", price: 17, image: "images/f3.png", desc: "Crispy cup-and-char pepperoni, mozzarella & chili-infused wildflower honey." },
    { id: "pasta-alfredo", name: "Creamy Garlic Alfredo", category: "pasta", price: 18, image: "images/f4.png", desc: "Silky parmesan cream sauce tossed with herb-roasted garlic & al dente pasta." },
    { id: "fries-truffle", name: "Truffle Parmesan Fries", category: "fries", price: 10, image: "images/f5.png", desc: "Twice-cooked golden shoestring fries dusted with aged parmesan & parsley." },
    { id: "pizza-supreme", name: "Wood-Fired Supreme", category: "pizza", price: 15, image: "images/f6.png", desc: "Roasted bell peppers, charred mushrooms, smoked sausage & herb crust." },
    { id: "burger-bbq", name: "Smoky BBQ Bacon Burger", category: "burger", price: 12, image: "images/f7.png", desc: "Flame-grilled patty, applewood smoked bacon, crispy shallots & hickory BBQ." },
    { id: "burger-chicken", name: "Crispy Brioche Chicken", category: "burger", price: 14, image: "images/f8.png", desc: "Buttermilk-fried chicken breast, spicy slaw & dill pickles on toasted brioche." },
    { id: "pasta-arrabbiata", name: "Spicy Arrabbiata Penne", category: "pasta", price: 10, image: "images/f9.png", desc: "Slow-simmered crushed tomatoes, Calabrian chilies, garlic & extra virgin olive oil." }
  ];

  var PROMO_CODES = {
    CRUNCH20: { label: "Tasty Thursdays (20% Off)", rate: 0.2 },
    PIZZA15: { label: "Pizza Days (15% Off)", rate: 0.15 }
  };

  // =========================================================
  // 2. Dynamic Footer Year (fixes duplicate ID bug)
  // =========================================================
  function updateFooterYears() {
    var year = new Date().getFullYear();
    var targets = document.querySelectorAll("#displayYear, .displayYear");
    for (var i = 0; i < targets.length; i++) {
      targets[i].textContent = year;
    }
  }

  // =========================================================
  // 3. Toast Notification Helper
  // =========================================================
  var toastTimer = null;
  function showToast(message) {
    var toast = document.getElementById("feaneToast");
    if (!toast) return;
    toast.querySelector("span").textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("show");
    }, 2800);
  }

  // =========================================================
  // 4. LocalStorage Helpers & Cart State
  // =========================================================
  function readStore(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeStore(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // ignore storage quota errors
    }
  }

  var cart = readStore("crunch_cart", []);
  var activePromo = readStore("crunch_promo", null);

  function saveCart() {
    writeStore("crunch_cart", cart);
  }

  function getCartCount() {
    return cart.reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
  }

  function updateCartBadges(animatePop) {
    var count = getCartCount();
    var badges = document.querySelectorAll(".cart-badge");
    badges.forEach(function (badge) {
      badge.textContent = count;
      if (count > 0) {
        badge.classList.remove("empty");
        if (animatePop) {
          badge.classList.remove("pop");
          void badge.offsetWidth;
          badge.classList.add("pop");
        }
      } else {
        badge.classList.add("empty");
      }
    });
  }

  function addToCart(item, triggerEl) {
    var existing = cart.find(function (c) {
      return c.id === item.id;
    });
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        id: item.id,
        name: item.name,
        price: Number(item.price),
        image: item.image,
        qty: 1
      });
    }
    saveCart();
    updateCartBadges(true);
    renderCartDrawer();
    showToast(item.name + " added to your order");

    if (triggerEl) {
      triggerEl.classList.add("added");
      setTimeout(function () {
        triggerEl.classList.remove("added");
      }, 700);
    }
  }

  function changeCartQty(id, delta) {
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === id) {
        cart[i].qty += delta;
        if (cart[i].qty <= 0) {
          cart.splice(i, 1);
        }
        break;
      }
    }
    saveCart();
    updateCartBadges(false);
    renderCartDrawer();
  }

  function removeCartItem(id) {
    cart = cart.filter(function (item) {
      return item.id !== id;
    });
    saveCart();
    updateCartBadges(false);
    renderCartDrawer();
  }

  function renderCartDrawer() {
    var body = document.getElementById("cartDrawerBody");
    var subtotalEl = document.getElementById("cartSubtotal");
    var discountRow = document.getElementById("cartDiscountRow");
    var discountEl = document.getElementById("cartDiscount");
    var deliveryEl = document.getElementById("cartDelivery");
    var totalEl = document.getElementById("cartTotal");
    var checkoutBtn = document.getElementById("checkoutBtn");
    var promoInput = document.getElementById("promoCodeInput");

    if (!body) return;

    if (promoInput && activePromo) {
      promoInput.value = activePromo;
    }

    if (cart.length === 0) {
      body.innerHTML =
        '<div class="cart-empty">' +
        '<i class="fa fa-shopping-basket" aria-hidden="true"></i>' +
        "<h6>Your tray is empty</h6>" +
        "<p class=\"mb-0 small\">Add a signature pizza, burger, pasta, or fries to start your order.</p>" +
        "</div>";
      subtotalEl.textContent = "$0.00";
      if (discountRow) discountRow.style.display = "none";
      deliveryEl.textContent = "$0.00";
      totalEl.textContent = "$0.00";
      checkoutBtn.disabled = true;
      return;
    }

    var html = "";
    var subtotal = 0;

    cart.forEach(function (item) {
      subtotal += item.price * item.qty;
      html +=
        '<div class="cart-item">' +
        '<img src="' + item.image + '" alt="' + item.name + '">' +
        '<div class="cart-item-info">' +
        "<h6>" + item.name + "</h6>" +
        "<span>$" + (item.price * item.qty).toFixed(2) + "</span>" +
        "</div>" +
        '<div class="cart-qty-controls">' +
        '<button type="button" class="cart-qty-btn" data-action="dec" data-id="' + item.id + '" aria-label="Decrease quantity">-</button>' +
        "<strong>" + item.qty + "</strong>" +
        '<button type="button" class="cart-qty-btn" data-action="inc" data-id="' + item.id + '" aria-label="Increase quantity">+</button>' +
        '<button type="button" class="cart-remove-btn" data-action="remove" data-id="' + item.id + '" aria-label="Remove item"><i class="fa fa-trash"></i></button>' +
        "</div>" +
        "</div>";
    });

    body.innerHTML = html;

    var discount = 0;
    if (activePromo && PROMO_CODES[activePromo]) {
      discount = subtotal * PROMO_CODES[activePromo].rate;
      discountRow.style.display = "flex";
      discountEl.textContent = "-$" + discount.toFixed(2);
    } else {
      discountRow.style.display = "none";
    }

    var delivery = subtotal >= 35 ? 0 : 3.5;
    var total = Math.max(0, subtotal - discount + delivery);

    subtotalEl.textContent = "$" + subtotal.toFixed(2);
    deliveryEl.textContent = delivery === 0 ? "Free" : "$" + delivery.toFixed(2);
    totalEl.textContent = "$" + total.toFixed(2);
    checkoutBtn.disabled = false;
  }

  // =========================================================
  // 5. Inject Shared UI Shell (Cart Drawer, Search, Account, Toast, Top Btn)
  // =========================================================
  function injectSharedUI() {
    if (document.getElementById("feaneBackdrop")) return;

    var shell = document.createElement("div");
    shell.innerHTML =
      '<div id="feaneBackdrop" class="feane-backdrop"></div>' +

      // Cart Drawer
      '<aside id="cartDrawer" class="cart-drawer" aria-label="Shopping Cart">' +
        '<div class="cart-drawer-header">' +
          '<h4>Your Order</h4>' +
          '<button type="button" class="drawer-close-btn" id="closeCartBtn" aria-label="Close Cart">&times;</button>' +
        '</div>' +
        '<div id="cartDrawerBody" class="cart-drawer-body"></div>' +
        '<div class="cart-drawer-footer">' +
          '<div class="promo-row">' +
            '<input type="text" id="promoCodeInput" placeholder="Promo code (CRUNCH20 or PIZZA15)">' +
            '<button type="button" id="applyPromoBtn">Apply</button>' +
          '</div>' +
          '<div class="cart-summary-line"><span>Subtotal</span><span id="cartSubtotal">$0.00</span></div>' +
          '<div class="cart-summary-line" id="cartDiscountRow" style="display:none;"><span>Promo Discount</span><span id="cartDiscount" class="text-success">-$0.00</span></div>' +
          '<div class="cart-summary-line"><span>Delivery (Free $35+)</span><span id="cartDelivery">$0.00</span></div>' +
          '<div class="cart-summary-line total"><span>Total</span><span id="cartTotal">$0.00</span></div>' +
          '<button type="button" id="checkoutBtn" class="checkout-btn">Place Order Now</button>' +
        '</div>' +
      '</aside>' +

      // Search Modal
      '<div id="searchModal" class="feane-modal" role="dialog" aria-modal="true" aria-label="Search Menu">' +
        '<div class="feane-modal-header">' +
          '<h5><i class="fa fa-search mr-2 crunch-accent"></i>Quick Menu Search</h5>' +
          '<button type="button" class="drawer-close-btn" data-close-modal="searchModal" aria-label="Close Search">&times;</button>' +
        '</div>' +
        '<div class="feane-modal-body">' +
          '<input type="text" id="modalSearchInput" class="form-control" placeholder="Search burgers, pizza, pasta, fries...">' +
          '<div id="modalSearchResults" class="search-results-list"></div>' +
        '</div>' +
      '</div>' +

      // Account Modal
      '<div id="accountModal" class="feane-modal" role="dialog" aria-modal="true" aria-label="Guest Profile">' +
        '<div class="feane-modal-header">' +
          '<h5><i class="fa fa-user-circle mr-2 crunch-accent"></i>Crunch Guest Club</h5>' +
          '<button type="button" class="drawer-close-btn" data-close-modal="accountModal" aria-label="Close Account">&times;</button>' +
        '</div>' +
        '<div class="feane-modal-body">' +
          '<form id="guestProfileForm" class="mb-3">' +
            '<div class="form-group">' +
              '<label class="small font-weight-bold">Your Name</label>' +
              '<input type="text" id="guestNameInput" class="form-control" placeholder="e.g. Alex Morgan">' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="small font-weight-bold">Email Address</label>' +
              '<input type="email" id="guestEmailInput" class="form-control" placeholder="alex@example.com">' +
            '</div>' +
            '<button type="submit" class="feane-btn btn-block">Save Guest Profile</button>' +
          '</form>' +
          '<hr>' +
          '<h6 class="font-weight-bold mb-2">Recent Activity</h6>' +
          '<div id="guestHistoryBox" class="small text-muted"></div>' +
        '</div>' +
      '</div>' +

      // Toast
      '<div id="feaneToast" class="feane-toast" role="status" aria-live="polite">' +
        '<i class="fa fa-check-circle" aria-hidden="true"></i>' +
        '<span>Updated!</span>' +
      '</div>' +

      // Back to Top
      '<button type="button" id="backToTopBtn" class="back-to-top" aria-label="Back to top">' +
        '<i class="fa fa-angle-up" aria-hidden="true"></i>' +
      '</button>';

    document.body.appendChild(shell);
  }

  function closeAllOverlays() {
    var backdrop = document.getElementById("feaneBackdrop");
    var cartDrawer = document.getElementById("cartDrawer");
    var modals = document.querySelectorAll(".feane-modal");
    if (backdrop) backdrop.classList.remove("open");
    if (cartDrawer) cartDrawer.classList.remove("open");
    modals.forEach(function (m) {
      m.classList.remove("open");
    });
  }

  function openCartDrawer() {
    closeAllOverlays();
    renderCartDrawer();
    document.getElementById("feaneBackdrop").classList.add("open");
    document.getElementById("cartDrawer").classList.add("open");
  }

  function openModal(id) {
    closeAllOverlays();
    document.getElementById("feaneBackdrop").classList.add("open");
    var modal = document.getElementById(id);
    if (modal) modal.classList.add("open");
  }

  function renderSearchModalResults(query) {
    var container = document.getElementById("modalSearchResults");
    if (!container) return;
    var q = (query || "").trim().toLowerCase();
    var matches = MENU_CATALOG.filter(function (item) {
      return (
        item.name.toLowerCase().indexOf(q) !== -1 ||
        item.category.toLowerCase().indexOf(q) !== -1 ||
        item.desc.toLowerCase().indexOf(q) !== -1
      );
    });

    if (matches.length === 0) {
      container.innerHTML = '<p class="text-muted text-center my-3">No dishes matched "' + q + '".</p>';
      return;
    }

    container.innerHTML = matches
      .slice(0, 6)
      .map(function (item) {
        return (
          '<div class="search-result-item">' +
            '<div class="search-result-left">' +
              '<img src="' + item.image + '" alt="' + item.name + '">' +
              '<div>' +
                '<div class="font-weight-bold small">' + item.name + '</div>' +
                '<div class="text-muted small text-capitalize">' + item.category + ' &bull; $' + item.price + '</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="crunch-modal-add-btn modal-add-btn" data-id="' + item.id + '">Add</button>' +
          '</div>'
        );
      })
      .join("");
  }

  function renderAccountModal() {
    var user = readStore("crunch_user", { name: "", email: "" });
    var orders = readStore("crunch_orders", []);
    var reservations = readStore("crunch_reservations", []);

    var nameIn = document.getElementById("guestNameInput");
    var emailIn = document.getElementById("guestEmailInput");
    var box = document.getElementById("guestHistoryBox");

    if (nameIn) nameIn.value = user.name || "";
    if (emailIn) emailIn.value = user.email || "";

    if (!box) return;
    if (orders.length === 0 && reservations.length === 0) {
      box.innerHTML = "<p class=\"mb-0\">No orders or table bookings yet. Try adding a dish or booking a table!</p>";
      return;
    }

    var lines = [];
    orders.slice(0, 3).forEach(function (o) {
      lines.push('<div class="mb-2 p-2 bg-light rounded"><strong>Order ' + o.id + '</strong> &bull; ' + o.items + ' items &bull; <strong>' + o.total + '</strong></div>');
    });
    reservations.slice(0, 2).forEach(function (r) {
      lines.push('<div class="mb-2 p-2 bg-light rounded"><strong>Table for ' + r.guests + '</strong> on ' + r.date + ' (' + r.time + ')</div>');
    });
    box.innerHTML = lines.join("");
  }

  // =========================================================
  // 6. Scroll Reveal & Counter Animations
  // =========================================================
  function animateCounter(el) {
    if (el.dataset.counted === "true") return;
    el.dataset.counted = "true";

    var target = parseFloat(el.dataset.count);
    var suffix = el.dataset.suffix || "";
    var isFloat = String(target).indexOf(".") !== -1;
    var duration = 1200;
    var start = null;

    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = target * eased;
      el.textContent = (isFloat ? current.toFixed(1) : Math.round(current)) + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target + suffix;
      }
    }
    requestAnimationFrame(step);
  }

  function initScrollAnimations() {
    var reveals = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      reveals.forEach(function (el) {
        el.classList.add("is-visible");
      });
      document.querySelectorAll("[data-count]").forEach(animateCounter);
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var delay = parseInt(entry.target.dataset.delay || "0", 10);
            setTimeout(function () {
              entry.target.classList.add("is-visible");
            }, delay);

            var counters = entry.target.querySelectorAll("[data-count]");
            counters.forEach(animateCounter);
            if (entry.target.hasAttribute("data-count")) {
              animateCounter(entry.target);
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    reveals.forEach(function (el) {
      observer.observe(el);
    });
  }

  // =========================================================
  // 7. Sticky Header & Back-to-Top Scroll Listener
  // =========================================================
  function initScrollEffects() {
    var header = document.querySelector(".header_section");
    var backBtn = document.getElementById("backToTopBtn");

    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      if (header) {
        if (y > 40) {
          header.classList.add("scrolled");
        } else {
          header.classList.remove("scrolled");
        }
      }
      if (backBtn) {
        if (y > 320) {
          backBtn.classList.add("visible");
        } else {
          backBtn.classList.remove("visible");
        }
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (backBtn) {
      backBtn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  // =========================================================
  // 8. Isotope Filtering + Live Menu Search
  // =========================================================
  function initMenuGrid() {
    var $gridEl = $(".grid");
    if (!$gridEl.length) return;

    var activeCategory = "*";
    var searchTerm = "";
    var $grid = null;

    if ($.fn.isotope) {
      $grid = $gridEl.isotope({
        itemSelector: ".all",
        percentPosition: false,
        masonry: {
          columnWidth: ".all"
        }
      });
    }

    function applyFilter() {
      var emptyMsg = document.getElementById("emptyMenuState");
      var visibleCount = 0;

      if ($grid) {
        $grid.isotope({
          filter: function () {
            var $this = $(this);
            var catMatch = activeCategory === "*" || $this.is(activeCategory);
            var text = $this.text().toLowerCase();
            var searchMatch = !searchTerm || text.indexOf(searchTerm) !== -1;
            var show = catMatch && searchMatch;
            if (show) {
              visibleCount++;
              $this.find(".reveal").addClass("is-visible");
            }
            return show;
          }
        });
      } else {
        $gridEl.find(".all").each(function () {
          var $this = $(this);
          var catMatch = activeCategory === "*" || $this.is(activeCategory);
          var searchMatch = !searchTerm || $this.text().toLowerCase().indexOf(searchTerm) !== -1;
          if (catMatch && searchMatch) {
            $this.show();
            visibleCount++;
          } else {
            $this.hide();
          }
        });
      }

      if (emptyMsg) {
        emptyMsg.style.display = visibleCount === 0 ? "block" : "none";
      }
    }

    $(".filters_menu li").on("click", function () {
      $(".filters_menu li").removeClass("active");
      $(this).addClass("active");
      activeCategory = $(this).attr("data-filter") || "*";
      applyFilter();
    });

    var searchInput = document.getElementById("menuSearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", function (e) {
        searchTerm = e.target.value.trim().toLowerCase();
        applyFilter();
      });
    }

    // Re-layout Isotope once all images finish loading
    $(window).on("load", function () {
      if ($grid) {
        $grid.isotope("layout");
      }
    });
  }

  // =========================================================
  // 9. Table Booking Form + About Story Toggle
  // =========================================================
  function initFormsAndToggles() {
    var dateInput = document.getElementById("bookingDate");
    if (dateInput) {
      var today = new Date().toISOString().split("T")[0];
      dateInput.setAttribute("min", today);
      if (!dateInput.value) dateInput.value = today;
    }

    var bookingForm = document.getElementById("bookingForm");
    if (bookingForm) {
      bookingForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var name = document.getElementById("bookingName").value.trim();
        var phone = document.getElementById("bookingPhone").value.trim();
        var email = document.getElementById("bookingEmail").value.trim();
        var guests = document.getElementById("bookingGuests").value;
        var date = document.getElementById("bookingDate").value;
        var timeEl = document.getElementById("bookingTime");
        var time = timeEl ? timeEl.value : "7:00 PM";

        if (!name || !phone || !email || !guests || !date) {
          showToast("Please complete all reservation fields");
          return;
        }

        var reservations = readStore("crunch_reservations", []);
        reservations.unshift({ name: name, guests: guests, date: date, time: time });
        writeStore("crunch_reservations", reservations.slice(0, 10));

        var confirmBox = document.getElementById("bookingConfirmation");
        if (confirmBox) {
          confirmBox.innerHTML =
            '<h6><i class="fa fa-check-circle mr-2"></i>Reservation Confirmed!</h6>' +
            '<p class="mb-0 small">We look forward to hosting <strong>' + name + "</strong> (Party of <strong>" + guests + "</strong>) on <strong>" + date + "</strong> at <strong>" + time + "</strong>. Confirmation sent to " + email + ".</p>";
          confirmBox.style.display = "block";
        }
        showToast("Table booked for " + guests + " guests!");
        bookingForm.reset();
        if (dateInput) dateInput.value = new Date().toISOString().split("T")[0];
        if ($.fn.niceSelect) {
          $("select").niceSelect("update");
        }
      });
    }

    var readMoreBtn = document.getElementById("readMoreStoryBtn");
    var extraStory = document.getElementById("aboutExtraStory");
    if (readMoreBtn && extraStory) {
      readMoreBtn.addEventListener("click", function () {
        var isHidden = extraStory.style.display === "" || extraStory.style.display === "none";
        extraStory.style.display = isHidden ? "block" : "none";
        readMoreBtn.innerHTML = isHidden
          ? 'Show Less <i class="fa fa-angle-up"></i>'
          : 'Read Our Story <i class="fa fa-arrow-right"></i>';
      });
    }
  }

  // =========================================================
  // 10. Global Click / Submit Listeners for Shared Controls
  // =========================================================
  function bindGlobalEvents() {
    document.addEventListener("click", function (e) {
      var cartLink = e.target.closest(".cart_link");
      if (cartLink) {
        e.preventDefault();
        openCartDrawer();
        return;
      }

      var searchBtn = e.target.closest(".nav_search-btn");
      if (searchBtn) {
        e.preventDefault();
        renderSearchModalResults("");
        openModal("searchModal");
        setTimeout(function () {
          var input = document.getElementById("modalSearchInput");
          if (input) input.focus();
        }, 120);
        return;
      }

      var userLink = e.target.closest(".user_link");
      if (userLink) {
        e.preventDefault();
        renderAccountModal();
        openModal("accountModal");
        return;
      }

      var addBtn = e.target.closest(".add-to-cart-btn");
      if (addBtn) {
        e.preventDefault();
        var item = {
          id: addBtn.dataset.id,
          name: addBtn.dataset.name,
          price: parseFloat(addBtn.dataset.price),
          image: addBtn.dataset.image
        };
        addToCart(item, addBtn);
        return;
      }

      var promoOfferBtn = e.target.closest("[data-promo-code]");
      if (promoOfferBtn) {
        e.preventDefault();
        var code = promoOfferBtn.dataset.promoCode;
        if (PROMO_CODES[code]) {
          activePromo = code;
          writeStore("crunch_promo", code);
          showToast("Promo " + code + " applied! Opening your tray.");
          openCartDrawer();
        }
        return;
      }

      var modalAddBtn = e.target.closest(".modal-add-btn");
      if (modalAddBtn) {
        var found = MENU_CATALOG.find(function (m) {
          return m.id === modalAddBtn.dataset.id;
        });
        if (found) addToCart(found, null);
        return;
      }

      var qtyBtn = e.target.closest(".cart-qty-btn, .cart-remove-btn");
      if (qtyBtn) {
        var action = qtyBtn.dataset.action;
        var itemId = qtyBtn.dataset.id;
        if (action === "inc") changeCartQty(itemId, 1);
        else if (action === "dec") changeCartQty(itemId, -1);
        else if (action === "remove") removeCartItem(itemId);
        return;
      }

      var closeModalBtn = e.target.closest("[data-close-modal]");
      if (closeModalBtn || e.target.id === "closeCartBtn" || e.target.id === "feaneBackdrop") {
        closeAllOverlays();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeAllOverlays();
    });

    var modalSearchInput = document.getElementById("modalSearchInput");
    if (modalSearchInput) {
      modalSearchInput.addEventListener("input", function (e) {
        renderSearchModalResults(e.target.value);
      });
    }

    var applyPromoBtn = document.getElementById("applyPromoBtn");
    if (applyPromoBtn) {
      applyPromoBtn.addEventListener("click", function () {
        var input = document.getElementById("promoCodeInput");
        var code = (input ? input.value : "").trim().toUpperCase();
        if (PROMO_CODES[code]) {
          activePromo = code;
          writeStore("crunch_promo", code);
          renderCartDrawer();
          showToast(PROMO_CODES[code].label + " applied!");
        } else {
          activePromo = null;
          writeStore("crunch_promo", null);
          renderCartDrawer();
          showToast("Try CRUNCH20 or PIZZA15");
        }
      });
    }

    var checkoutBtn = document.getElementById("checkoutBtn");
    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", function () {
        if (cart.length === 0) return;
        var total = document.getElementById("cartTotal").textContent;
        var count = getCartCount();
        var orders = readStore("crunch_orders", []);
        orders.unshift({
          id: "#" + Math.floor(1000 + Math.random() * 9000),
          items: count,
          total: total
        });
        writeStore("crunch_orders", orders.slice(0, 10));

        cart = [];
        saveCart();
        updateCartBadges(false);
        renderCartDrawer();
        closeAllOverlays();
        showToast("Order placed (" + total + ")! Kitchen is firing it up.");
      });
    }

    var guestForm = document.getElementById("guestProfileForm");
    if (guestForm) {
      guestForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var name = document.getElementById("guestNameInput").value.trim();
        var email = document.getElementById("guestEmailInput").value.trim();
        writeStore("crunch_user", { name: name, email: email });
        showToast("Guest profile saved!");
        closeAllOverlays();
      });
    }
  }

  // =========================================================
  // 11. Initialize Plugins & Page Features
  // =========================================================
  $(document).ready(function () {
    updateFooterYears();
    injectSharedUI();
    updateCartBadges(false);
    bindGlobalEvents();
    initScrollEffects();
    initScrollAnimations();
    initMenuGrid();
    initFormsAndToggles();

    if ($.fn.niceSelect && $("select").length) {
      $("select").niceSelect();
    }

    if ($.fn.owlCarousel && $(".client_owl-carousel").length) {
      $(".client_owl-carousel").owlCarousel({
        loop: true,
        margin: 10,
        dots: false,
        nav: true,
        autoplay: true,
        autoplayTimeout: 4500,
        autoplayHoverPause: true,
        smartSpeed: 650,
        navText: [
          '<i class="fa fa-angle-left" aria-hidden="true"></i>',
          '<i class="fa fa-angle-right" aria-hidden="true"></i>'
        ],
        responsive: {
          0: { items: 1 },
          768: { items: 2 },
          1000: { items: 2 }
        }
      });
    }
  });
})(jQuery);
