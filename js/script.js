"use strict";

// Выпадающее меню и моб навигация 
function initMenu() {
  const menuButton = document.querySelector("[data-menu-toggle]");
  const menu = document.querySelector("[data-menu]");
  const dropdownButton = document.querySelector("[data-dropdown-toggle]");
  const dropdownMenu = document.querySelector("[data-dropdown-menu]");

  if (!menuButton || !menu) return;

  const closeMenu = () => {
    menu.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
  };

  menuButton.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("menu-open", isOpen);
  });

  if (dropdownButton && dropdownMenu) {
    dropdownButton.addEventListener("click", () => {
      const isOpen = !dropdownMenu.hidden;
      dropdownMenu.hidden = isOpen;
      dropdownButton.setAttribute("aria-expanded", String(!isOpen));
      dropdownButton.closest(".nav-dropdown").classList.toggle("is-open", !isOpen);
    });

    document.querySelectorAll("[data-category-link]").forEach((link) => {
      link.addEventListener("click", () => {
        const filter = link.dataset.categoryLink;
        setCollectionFilter(filter);
        dropdownMenu.hidden = true;
        dropdownButton.setAttribute("aria-expanded", "false");
        dropdownButton.closest(".nav-dropdown").classList.remove("is-open");
        closeMenu();
      });
    });
  }

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeMenu();
  });
}

// All / Man / Woman 
function setCollectionFilter(filter) {
  const buttons = document.querySelectorAll("[data-filter]");
  const cards = document.querySelectorAll(".collections-grid [data-category]");

  buttons.forEach((button) => {
    const isActive = button.dataset.filter === filter;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  cards.forEach((card) => {
    card.hidden = filter !== "all" && card.dataset.category !== filter;
  });
}

function initTabs() {
  const buttons = document.querySelectorAll("[data-filter]");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      setCollectionFilter(button.dataset.filter);
    });
  });
}

// Аккордеон FAQ
function initAccordion() {
  document.querySelectorAll("[data-accordion]").forEach((accordion) => {
    const buttons = accordion.querySelectorAll("[data-accordion-button]");

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const item = button.closest(".faq-item");
        const answer = item.querySelector("[data-accordion-content]");
        const willOpen = button.getAttribute("aria-expanded") !== "true";

        buttons.forEach((otherButton) => {
          const otherItem = otherButton.closest(".faq-item");
          const otherAnswer = otherItem.querySelector("[data-accordion-content]");
          otherButton.setAttribute("aria-expanded", "false");
          otherItem.classList.remove("active");
          otherAnswer.hidden = true;
        });

        if (willOpen) {
          button.setAttribute("aria-expanded", "true");
          item.classList.add("active");
          answer.hidden = false;
        }
      });
    });
  });
}

// слайдер товаров New This Week
function initSlider() {
  document.querySelectorAll("[data-product-slider]").forEach((slider) => {
    const previousButton = document.querySelector("[data-slider-prev]");
    const nextButton = document.querySelector("[data-slider-next]");
    const counter = document.querySelector("[data-slider-counter]");
    const cards = slider.querySelectorAll("[data-product-slide]");

    if (!previousButton || !nextButton || cards.length === 0) return;

    const getStep = () => {
      const firstCard = cards[0];
      const styles = window.getComputedStyle(slider);
      const gap = parseFloat(styles.columnGap || styles.gap) || 0;
      return firstCard.getBoundingClientRect().width + gap;
    };

    const updateCounter = () => {
      const step = getStep();
      const index = Math.round(slider.scrollLeft / step);
      const visibleCount = window.innerWidth <= 900 ? 2 : 3;
      const maxIndex = Math.max(0, cards.length - visibleCount);
      const current = Math.min(index, maxIndex);
      if (counter) counter.textContent = `${current + 1} / ${cards.length}`;
    };

    previousButton.addEventListener("click", () => {
      if (slider.scrollLeft <= 2) {
        slider.scrollTo({ left: slider.scrollWidth, behavior: "smooth" });
      } else {
        slider.scrollBy({ left: -getStep(), behavior: "smooth" });
      }
      window.setTimeout(updateCounter, 350);
    });

    nextButton.addEventListener("click", () => {
      const atEnd = slider.scrollLeft + slider.clientWidth >= slider.scrollWidth - 2;
      if (atEnd) {
        slider.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        slider.scrollBy({ left: getStep(), behavior: "smooth" });
      }
      window.setTimeout(updateCounter, 350);
    });

    slider.addEventListener("scroll", updateCounter);
    window.addEventListener("resize", updateCounter);
    updateCounter();
  });
}

// окно регистрации
function initModal() {
  const modal = document.querySelector("[data-modal]");
  const openButton = document.querySelector("[data-modal-open]");
  const closeButton = document.querySelector("[data-modal-close]");
  const form = document.querySelector("[data-registration-form]");
  const message = document.querySelector("[data-registration-message]");

  if (!modal || !openButton || !closeButton || !form || !message) return;

  let lastFocusedElement = null;

  openButton.addEventListener("click", () => {
    lastFocusedElement = openButton;
    modal.showModal();
  });

  const closeModal = () => {
    modal.close();
    if (lastFocusedElement) lastFocusedElement.focus();
  };

  closeButton.addEventListener("click", closeModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;
    const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    form.querySelectorAll(".field-error").forEach((field) => {
      field.textContent = "";
    });
    message.textContent = "";

    let hasError = false;

    if (!name) {
      form.querySelector('[data-error-for="name"]').textContent = "Enter your name.";
      hasError = true;
    }

    if (!email) {
      form.querySelector('[data-error-for="email"]').textContent = "Enter your email.";
      hasError = true;
    } else if (!emailIsValid) {
      form.querySelector('[data-error-for="email"]').textContent = "Enter a valid email.";
      hasError = true;
    }

    if (password.length < 6) {
      form.querySelector('[data-error-for="password"]').textContent =
        "Password must contain at least 6 characters.";
      hasError = true;
    }

    if (hasError) return;

    message.textContent = `Thank you, ${name}! The form has been completed successfully.`;
    form.reset();
  });
}

function initCookies() {
  const notice = document.querySelector("[data-cookie-notice]");
  const acceptButton = document.querySelector("[data-cookie-accept]");

  if (!notice || !acceptButton) return;

  try {
    if (localStorage.getItem("fashion-store-cookies-accepted") !== "true") {
      notice.hidden = false;
    }
  } catch (error) {
    notice.hidden = false;
  }
acceptButton.addEventListener("click", () => {
    notice.hidden = true;
    try {
      localStorage.setItem("fashion-store-cookies-accepted", "true");
    } catch (error) {
      // Уведомление закрывается и без доступа к localStorage.
    }
  });
}

initMenu();
initTabs();
initAccordion();
initSlider();
initModal();
initCookies();
