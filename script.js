const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");
const navLinks = [...document.querySelectorAll('.nav-menu a[href^="#"]')];
const sections = [...document.querySelectorAll("main section[id]")];

function closeMenu() {
  if (!navToggle || !navMenu) return;

  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "메뉴 열기");
  navMenu.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "메뉴 열기" : "메뉴 닫기");
    navMenu.classList.toggle("is-open", !isOpen);
    document.body.classList.toggle("menu-open", !isOpen);
  });

  navLinks.forEach((link) => link.addEventListener("click", closeMenu));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
      navToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 860) closeMenu();
  });
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        navLinks.forEach((link) => {
          const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
          if (isCurrent) {
            link.setAttribute("aria-current", "true");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    },
    { rootMargin: "-25% 0px -65%", threshold: 0 },
  );

  sections.forEach((section) => observer.observe(section));
}

const year = document.querySelector("#current-year");
if (year) year.textContent = String(new Date().getFullYear());

const emailPopoverControllers = Array.from(document.querySelectorAll(".email-popover-wrap"))
  .map((wrap) => {
    const trigger = wrap.querySelector(".email-trigger");
    const popover = wrap.querySelector(".email-popover");
    const copyButton = wrap.querySelector("[data-copy-email]");
    const sendLink = wrap.querySelector("[data-send-email]");
    const status = wrap.querySelector("[data-copy-status]");
    let resetTimer;

    if (!trigger || !popover || !copyButton || !status) return null;

    function resetCopyFeedback() {
      window.clearTimeout(resetTimer);
      copyButton.textContent = "Copy email";
      status.textContent = "";
    }

    function close({ restoreFocus = false } = {}) {
      popover.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
      resetCopyFeedback();
      if (restoreFocus) trigger.focus();
    }

    function open() {
      emailPopoverControllers.forEach((controller) => {
        if (controller && controller.wrap !== wrap) controller.close();
      });
      popover.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
      copyButton.focus();
    }

    async function copyEmail() {
      const email = wrap.dataset.email;

      try {
        await navigator.clipboard.writeText(email);
        copyButton.textContent = "Copied!";
        status.textContent = "Email address copied to clipboard.";
      } catch {
        copyButton.textContent = "Copy failed";
        status.textContent = "Could not copy the email address.";
      }

      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(resetCopyFeedback, 1800);
    }

    trigger.addEventListener("click", () => {
      const isOpen = trigger.getAttribute("aria-expanded") === "true";
      if (isOpen) close();
      else open();
    });

    copyButton.addEventListener("click", copyEmail);
    sendLink?.addEventListener("click", () => close());

    return { wrap, trigger, close };
  })
  .filter(Boolean);

document.addEventListener("click", (event) => {
  emailPopoverControllers.forEach((controller) => {
    if (!controller.wrap.contains(event.target)) controller.close();
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;

  emailPopoverControllers.forEach((controller) => {
    if (controller.trigger.getAttribute("aria-expanded") === "true") {
      controller.close({ restoreFocus: true });
    }
  });
});
