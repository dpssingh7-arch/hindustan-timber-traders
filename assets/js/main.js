const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

document.querySelectorAll(".reveal").forEach((item) => revealObserver.observe(item));

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const counter = entry.target;
      const target = Number(counter.dataset.count || 0);
      const suffix = counter.dataset.suffix || "+";
      const duration = 1300;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const value = Math.floor(progress * target);
        counter.textContent = `${value.toLocaleString("en-IN")}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
      counterObserver.unobserve(counter);
    });
  },
  { threshold: 0.4 }
);

document.querySelectorAll("[data-count]").forEach((counter) => counterObserver.observe(counter));

const searchInput = document.querySelector("[data-product-search]");
const categoryFilter = document.querySelector("[data-category-filter]");
const productCards = document.querySelectorAll("[data-product-card]");

function filterProducts() {
  const query = (searchInput?.value || "").trim().toLowerCase();
  const category = categoryFilter?.value || "all";

  productCards.forEach((card) => {
    const haystack = `${card.dataset.title} ${card.dataset.category} ${card.textContent}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    const matchesCategory = category === "all" || card.dataset.category === category;
    card.style.display = matchesQuery && matchesCategory ? "" : "none";
  });
}

searchInput?.addEventListener("input", filterProducts);
categoryFilter?.addEventListener("change", filterProducts);

document.querySelectorAll("[data-inquiry]").forEach((button) => {
  button.addEventListener("click", () => {
    const product = button.dataset.inquiry;
    const url = `contact.html?requirement=${encodeURIComponent(product)}`;
    window.location.href = url;
  });
});

const requirementInput = document.querySelector("#productRequirement");
if (requirementInput) {
  const params = new URLSearchParams(window.location.search);
  const requirement = params.get("requirement");
  if (requirement) requirementInput.value = requirement;
}

const SUPABASE_URL = import.meta.env?.VITE_SUPABASE_URL || "https://haejvxjrtefcxlifomwq.supabase.co";
const SUPABASE_ANON_KEY = import.meta.env?.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhhZWp2eGpydGVmY3hsaWZvbXdxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIzODg2MzEsImV4cCI6MjA5Nzk2NDYzMX0.vwXCTshwzyR-wno3kXzRB0WnFLOQUkBIkOwHKy6rq-U";

function cleanFormValue(formData, name) {
  const value = String(formData.get(name) || "").trim();
  return value || null;
}

document.querySelectorAll("form[data-contact-form]").forEach((form) => {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = form.querySelector("[data-form-status]");
    const submitButton = form.querySelector("button[type='submit']");
    const formData = new FormData(form);

    if (cleanFormValue(formData, "company")) {
      form.reset();
      return;
    }

    const inquiry = {
      name: cleanFormValue(formData, "name"),
      phone: cleanFormValue(formData, "phone"),
      email: cleanFormValue(formData, "email"),
      product_requirement: cleanFormValue(formData, "requirement"),
      message: cleanFormValue(formData, "message"),
      source_page: window.location.href,
      user_agent: navigator.userAgent,
    };

    if (!inquiry.name || !inquiry.phone) {
      if (status) status.textContent = "Please enter your name and phone number.";
      return;
    }

    if (status) status.textContent = "Sending your inquiry...";
    if (submitButton) submitButton.disabled = true;

    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/contact_inquiries`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify(inquiry),
      });

      if (!response.ok) throw new Error("Inquiry could not be saved.");

      if (status) {
        status.textContent = "Thank you. Your inquiry has been saved. Our team will contact you shortly.";
      }
      form.reset();
    } catch (error) {
      if (status) {
        status.textContent = "Sorry, your inquiry could not be sent. Please call or WhatsApp us directly.";
      }
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
});
