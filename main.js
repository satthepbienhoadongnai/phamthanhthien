document.addEventListener("DOMContentLoaded", () => {
  // 1. Kích hoạt GSAP & ScrollTrigger
  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
  }

  // 2. Khởi tạo cuộn mượt Lenis
  let lenis = null;
  if (typeof Lenis !== "undefined") {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    if (typeof ScrollTrigger !== "undefined") {
      lenis.on("scroll", ScrollTrigger.update);
    }
  }

  // 3. Hiệu ứng màn hình chờ (Preloader)
  const pre = document.querySelector("[data-pre]");
  const preFill = document.querySelector("[data-pre-fill]");
  if (pre && typeof gsap !== "undefined") {
    const tl = gsap.timeline({
      onComplete: () => {
        pre.style.display = "none";
        animateHero();
      }
    });
    tl.to(preFill, {
      clipPath: "inset(0 0% 0 0)",
      duration: 0.9,
      ease: "power3.inOut"
    }).to(pre, {
      yPercent: -100,
      duration: 0.75,
      ease: "power4.inOut",
      delay: 0.15
    });
  } else if (pre) {
    pre.style.display = "none";
  }

  // 4. Hiệu ứng xuất hiện các thẻ Hero
  function animateHero() {
    if (typeof gsap === "undefined") return;
    gsap.from(".hero__head > *", {
      y: 28,
      opacity: 0,
      duration: 0.8,
      stagger: 0.12,
      ease: "power3.out"
    });
    gsap.from("[data-hc-last], [data-hc]", {
      y: 40,
      opacity: 0,
      scale: 0.94,
      duration: 0.75,
      stagger: 0.08,
      ease: "back.out(1.4)"
    });
  }

  // 5. Hiệu ứng hiện dần khi cuộn tới từng phần (Scroll Reveal)
  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.utils.toArray("[data-reveal]").forEach((el) => {
      gsap.from(el, {
        y: 36,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 86%",
          once: true
        }
      });
    });

    // Stagger cho các thẻ dịch vụ
    gsap.from("[data-svc-item]", {
      y: 32,
      opacity: 0,
      duration: 0.7,
      stagger: 0.1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: "[data-svc-list]",
        start: "top 82%",
        once: true
      }
    });

    // Hiệu ứng thu nhỏ nhẹ thẻ dự án phía sau khi thẻ mới xếp chồng lên
    const prods = gsap.utils.toArray("[data-prod]");
    prods.forEach((card, i) => {
      if (i < prods.length - 1) {
        gsap.to(card.querySelector(".prod-frame"), {
          scale: 0.95,
          opacity: 0.65,
          scrollTrigger: {
            trigger: prods[i + 1],
            start: "top 75%",
            end: "top 20%",
            scrub: true
          }
        });
      }
    });

    // Hiệu ứng đếm số ở mục Giới thiệu
    document.querySelectorAll("[data-count]").forEach((el) => {
      const target = parseInt(el.getAttribute("data-count"), 10) || 0;
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target,
        duration: 1.6,
        ease: "power2.out",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true
        },
        onUpdate: () => {
          el.textContent = Math.round(obj.val);
        }
      });
    });
  }

  // 6. Con trỏ chuột tùy chỉnh
  const cursorDot = document.querySelector("[data-cursor-dot]");
  if (cursorDot && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("mousemove", (e) => {
      cursorDot.style.left = e.clientX + "px";
      cursorDot.style.top = e.clientY + "px";
    });
    document.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("mouseenter", () => {
        cursorDot.style.width = "32px";
        cursorDot.style.height = "32px";
      });
      el.addEventListener("mouseleave", () => {
        cursorDot.style.width = "10px";
        cursorDot.style.height = "10px";
      });
    });
  }

  // 7. Menu Mobile & Điều hướng cuộn mượt tới mục
  const menuBtn = document.querySelector("[data-menu-btn]");
  const menuClose = document.querySelector("[data-menu-close]");
  const sheet = document.querySelector("[data-sheet]");

  if (menuBtn && sheet) {
    menuBtn.addEventListener("click", () => {
      sheet.classList.add("is-open");
      menuBtn.setAttribute("aria-expanded", "true");
    });
  }
  if (menuClose && sheet) {
    menuClose.addEventListener("click", () => {
      sheet.classList.remove("is-open");
      if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        if (sheet) sheet.classList.remove("is-open");
        if (lenis) {
          lenis.scrollTo(target, { offset: -70 });
        } else {
          target.scrollIntoView({ behavior: "smooth" });
        }
      }
    });
  });

  // 8. Nút về đầu trang (ToTop)
  const toTop = document.querySelector("[data-totop]");
  if (toTop) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 500) {
        toTop.classList.add("is-visible");
      } else {
        toTop.classList.remove("is-visible");
      }
    });
    toTop.addEventListener("click", () => {
      if (lenis) {
        lenis.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }
});
