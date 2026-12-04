document.addEventListener("DOMContentLoaded", () => {
  const html = document.documentElement;
  html.setAttribute("data-ready", "1");

  // 1. Khởi tạo cuộn mượt Lenis
  if (typeof Lenis !== "undefined") {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Cuộn mượt khi bấm menu
    document.querySelectorAll("[data-go], .logo").forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");
        if (href && href.startsWith("#")) {
          e.preventDefault();
          const target = document.querySelector(href);
          if (target) {
            lenis.scrollTo(target);
            closeSheet();
          }
        }
      });
    });

    // Nút về đầu trang
    const toTop = document.querySelector("[data-totop]");
    if (toTop) {
      toTop.addEventListener("click", () => lenis.scrollTo(0));
      window.addEventListener("scroll", () => {
        toTop.classList.toggle("is-show", window.scrollY > 500);
      });
    }
  }

  // 2. Xử lý Preloader (Màn hình chờ)
  const pre = document.querySelector("[data-pre]");
  const preFill = document.querySelector("[data-pre-fill]");
  if (pre) {
    if (sessionStorage.getItem("lvt_seen")) {
      pre.style.display = "none";
    } else {
      setTimeout(() => {
        if (preFill) preFill.style.width = "100%";
      }, 150);
      setTimeout(() => {
        pre.classList.add("is-done");
        sessionStorage.setItem("lvt_seen", "1");
      }, 1200);
      setTimeout(() => {
        pre.style.display = "none";
      }, 2000);
    }
  }

  // 3. Con trỏ chuột tùy chỉnh
  const dot = document.querySelector("[data-cursor-dot]");
  if (dot && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("mousemove", (e) => {
      dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    });
  }

  // 4. Menu Mobile Sheet
  const menuBtn = document.querySelector("[data-menu-btn]");
  const menuClose = document.querySelector("[data-menu-close]");
  const sheet = document.querySelector("[data-sheet]");

  function closeSheet() {
    if (sheet) sheet.classList.remove("is-open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
  }

  if (menuBtn && sheet) {
    menuBtn.addEventListener("click", () => {
      sheet.classList.add("is-open");
      menuBtn.setAttribute("aria-expanded", "true");
    });
  }
  if (menuClose) menuClose.addEventListener("click", closeSheet);

  // 5. Lazy load ảnh từ thuộc tính data-bg
  document.querySelectorAll("[data-bg]").forEach((el) => {
    const isMobile = window.innerWidth < 768;
    const src = (isMobile && el.getAttribute("data-bg-sm")) || el.getAttribute("data-bg");
    if (src) {
      el.style.backgroundImage = `url("${src}")`;
    }
  });

  // 6. Hiệu ứng GSAP & ScrollTrigger
  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);

    // Đếm số tự động ở phần Giới thiệu
    document.querySelectorAll("[data-count]").forEach((el) => {
      const targetVal = parseInt(el.getAttribute("data-count"), 10);
      ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        once: true,
        onEnter: () => {
          gsap.fromTo(
            el,
            { innerText: 0 },
            {
              innerText: targetVal,
              duration: 1.6,
              snap: { innerText: 1 },
              ease: "power2.out"
            }
          );
        }
      });
    });

    // Hiệu ứng xuất hiện cho các thẻ dự án
    gsap.utils.toArray("[data-prod]").forEach((card) => {
      gsap.from(card, {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: card,
          start: "top 85%",
          once: true
        }
      });
    });

    // Hiệu ứng xuất hiện cho các dòng kinh nghiệm
    gsap.utils.toArray("[data-exp-row]").forEach((row, idx) => {
      gsap.from(row, {
        y: 25,
        opacity: 0,
        duration: 0.6,
        delay: idx * 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: row,
          start: "top 88%",
          once: true
        }
      });
    });
  }
});
