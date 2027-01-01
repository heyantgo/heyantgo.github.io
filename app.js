(function () {
  const site = window.SITE;
  const app = document.getElementById("app");
  const mobileNav = document.getElementById("mobile-nav");
  const menuBtn = document.querySelector("[data-menu-toggle]");
  const langButtons = document.querySelectorAll("[data-lang-toggle]");

  let lang = localStorage.getItem("kkaemi-lang") === "en" ? "en" : "ko";

  function t(value) {
    if (value && typeof value === "object" && (value.ko || value.en)) return value[lang];
    return value;
  }

  function copy() {
    return site.copy[lang];
  }

  function statValue(key) {
    const stats = site.stats;
    if (key === "followers") return stats.followers;
    if (key === "recentViews") return stats.recentViews[lang];
    if (key === "topViews") return stats.topViews[lang];
    return "";
  }

  function playerMarkup(item, options) {
    const featured = options && options.featured;
    const caption = featured
      ? `<div class="player-caption"><em>${item.episode}</em><strong>${t(site.featured.title)}</strong></div>`
      : "";
    return `
      <div class="player" data-player>
        <video playsinline webkit-playsinline preload="metadata" poster="${item.poster}" controls>
          <source src="${item.video}" type="video/mp4" />
        </video>
        <img class="player-poster" src="${item.poster}" alt="" />
        <button class="play-btn" type="button" aria-label="${featured ? copy().featuredPlay : t(item.title)}">
          <span></span>
        </button>
        ${caption}
      </div>
    `;
  }

  function chartMarkup() {
    const points = site.followerHistory;
    const width = 640;
    const height = 180;
    const padX = 8;
    const padY = 16;
    const max = 3500;
    const coords = points.map((point, index) => {
      const x = padX + (index * (width - padX * 2)) / (points.length - 1);
      const y = height - padY - (point.value / max) * (height - padY * 2);
      return [x, y];
    });
    const line = coords.map((pair, index) => `${index ? "L" : "M"}${pair[0].toFixed(1)},${pair[1].toFixed(1)}`).join(" ");
    const area = `${line} L${coords[coords.length - 1][0].toFixed(1)},${height - padY} L${coords[0][0].toFixed(1)},${height - padY} Z`;
    const dots = coords
      .map(
        (pair) =>
          `<circle cx="${pair[0].toFixed(1)}" cy="${pair[1].toFixed(1)}" r="3.5" fill="#111" />`
      )
      .join("");
    return `
      <svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${copy().channel.growth}">
        <path d="${area}" fill="#f3f3f1"></path>
        <path d="${line}" fill="none" stroke="#111" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"></path>
        ${dots}
      </svg>
    `;
  }

  function render() {
    const c = copy();
    document.documentElement.lang = lang;
    document.title = c.title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", c.description);

    document.querySelector("[data-brand]").textContent = t(site.name);
    document.querySelector("[data-i18n='skip']").textContent = c.skip;
    document.querySelectorAll("[data-nav]").forEach((link) => {
      link.textContent = c.nav[link.getAttribute("data-nav")];
    });
    const cta = document.querySelector("[data-nav-cta]");
    const syncCta = () => {
      cta.textContent = window.matchMedia("(min-width: 760px)").matches ? copy().nav.cta : copy().nav.contact;
    };
    syncCta();
    if (!window.__kkaemiCtaBound) {
      window.addEventListener("resize", syncCta);
      window.__kkaemiCtaBound = true;
    }
    document.querySelector("[data-menu-label]").textContent = mobileNav.hidden ? c.nav.menu : c.nav.close;
    langButtons.forEach((btn) => {
      btn.textContent = c.nav.lang;
    });

    const featured = site.featured;
    app.innerHTML = `
      <section class="hero">
        <div class="wrap hero-grid">
          <div class="hero-copy">
            <p class="eyebrow">${c.hero.eyebrow}</p>
            <h1>${c.hero.headline.map((line) => `<span>${line}</span>`).join("")}</h1>
            <p class="lead">${c.hero.lead}</p>
            <div class="hero-actions">
              <a class="btn btn-solid" href="#contact">${c.hero.primary}</a>
              <a class="btn btn-ghost" href="#works">${c.hero.secondary}</a>
            </div>
          </div>
          <div class="hero-media">
            ${playerMarkup(
              {
                video: featured.video,
                poster: featured.poster,
                title: featured.title,
                episode: featured.episode,
                duration: featured.duration,
              },
              { featured: true }
            )}
          </div>
          <div class="stats">
            ${c.stats
              .map(
                (item) => `
                  <div>
                    <div class="stat-value">${statValue(item.value)}</div>
                    <div class="stat-label">${item.label}</div>
                    <div class="stat-detail">${item.detail}</div>
                  </div>
                `
              )
              .join("")}
          </div>
        </div>
      </section>

      <section class="section" id="works">
        <div class="wrap">
          <p class="kicker">${c.works.kicker}</p>
          <h2>${c.works.title}</h2>
          <p class="section-lead">${c.works.lead}</p>
          <div class="featured-block">
            ${playerMarkup(
              {
                video: featured.video,
                poster: featured.poster,
                title: featured.title,
              },
              { featured: false }
            )}
            <div class="featured-detail">
              <img class="cover-card" src="${site.media.cover}" alt="${t(featured.title)}" />
              <div class="featured-meta">
                <h3>${t(featured.title)}</h3>
                <p class="sub">${t(featured.subtitle)}</p>
                <p class="sub">${t(featured.credit)}</p>
                <dl class="fact-list">
                  ${c.works.facts
                    .map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`)
                    .join("")}
                </dl>
              </div>
            </div>
          </div>
          <div class="gallery" aria-label="${c.works.gallery}">
            ${site.stills.map((still) => `<img src="${still.src}" alt="${t(still.alt)}" />`).join("")}
          </div>
          <div class="work-grid">
            ${site.works
              .map(
                (work) => `
                  <article class="work-card">
                    ${playerMarkup(work)}
                    <h3>${t(work.title)}</h3>
                    <p>${t(work.meta)} · ${work.date}</p>
                    <a class="inline" href="${work.href}" target="_blank" rel="noopener noreferrer">${c.works.open}</a>
                  </article>
                `
              )
              .join("")}
          </div>
        </div>
      </section>

      <section class="section" id="channel">
        <div class="wrap">
          <p class="kicker">${c.channel.kicker}</p>
          <h2>${c.channel.title}</h2>
          <p class="section-lead">${c.channel.lead}</p>
          <div class="metric-row">
            <div class="metric"><strong>${site.stats.recentLikes}</strong><span>${c.channel.likes}</span></div>
            <div class="metric"><strong>${site.stats.recentBookmarks}</strong><span>${c.channel.bookmarks}</span></div>
            <div class="metric"><strong>${site.stats.avgLikes}</strong><span>${c.channel.avg}</span></div>
          </div>
          <div class="chart-wrap">
            <h3>${c.channel.growth}</h3>
            ${chartMarkup()}
            <div class="history">
              ${site.followerHistory
                .map(
                  (point) => `
                    <div>
                      <strong>${point.value.toLocaleString(lang === "ko" ? "ko-KR" : "en-US")}${point.approx ? "*" : ""}</strong>
                      <span>${point.date}</span>
                    </div>
                  `
                )
                .join("")}
            </div>
          </div>
          <div class="posts">
            <h3>${c.channel.posts}</h3>
            ${site.posts
              .map((post) => {
                const title = post.href
                  ? `<a href="${post.href}" target="_blank" rel="noopener noreferrer">${t(post.title)}</a>`
                  : t(post.title);
                return `
                  <article class="post">
                    <div class="post-top">
                      <h4>${title}</h4>
                      <div class="post-views">${t(post.viewsShort)}</div>
                    </div>
                    <p>${t(post.type)} · ${post.date} · ${c.channel.views} ${post.views}</p>
                    <p>${t(post.engagement)}</p>
                  </article>
                `;
              })
              .join("")}
          </div>
        </div>
      </section>

      <section class="section" id="partners">
        <div class="wrap">
          <p class="kicker">${c.partners.kicker}</p>
          <h2>${c.partners.title}</h2>
          <p class="section-lead">${c.partners.lead}</p>
          <div class="partner-list">
            ${site.partners
              .map(
                (partner) => `
                  <article class="partner">
                    <div class="partner-top">
                      <h3>${partner.name}</h3>
                      <span class="status">${t(partner.status)}</span>
                    </div>
                    <p>${t(partner.detail)}</p>
                  </article>
                `
              )
              .join("")}
          </div>
        </div>
      </section>

      <section class="section" id="services">
        <div class="wrap">
          <p class="kicker">${c.services.kicker}</p>
          <h2>${c.services.title}</h2>
          <div class="service-list">
            ${c.services.items
              .map(
                (item) => `
                  <article class="service">
                    <h3>${item.title}</h3>
                    <p>${item.body}</p>
                  </article>
                `
              )
              .join("")}
          </div>
        </div>
      </section>

      <section class="section" id="contact">
        <div class="wrap">
          <p class="kicker">${c.contact.kicker}</p>
          <h2>${c.contact.title}</h2>
          <p class="section-lead">${c.contact.lead}</p>
          <div class="contact-panel">
            <p class="email-line"><a href="${site.links.mailto}">${site.email}</a></p>
            <div class="contact-actions">
              <a class="btn btn-solid" href="${site.links.mailto}">${c.contact.mail}</a>
              <button class="btn btn-ghost" type="button" data-copy-email>${c.contact.copy}</button>
            </div>
            <p class="copy-status" data-copy-status aria-live="polite"></p>
            <div class="contact-links">
              <a href="${site.links.x}" target="_blank" rel="noopener noreferrer">${c.contact.x} ${site.handle}</a>
              <a href="${site.links.instagram}" target="_blank" rel="noopener noreferrer">${c.contact.instagram} ${site.instagram}</a>
            </div>
          </div>
        </div>
      </section>

      <footer class="site-footer">
        <div class="wrap">${c.footer}</div>
      </footer>
    `;

    bindPlayers();
    const copyBtn = document.querySelector("[data-copy-email]");
    if (copyBtn) copyBtn.addEventListener("click", copyEmail);
    jumpToHash();
  }

  function jumpToHash() {
    if (!location.hash) return;
    const target = document.querySelector(location.hash);
    if (target) target.scrollIntoView({ behavior: "auto", block: "start" });
  }

  function bindPlayers() {
    document.querySelectorAll("[data-player]").forEach((player) => {
      const video = player.querySelector("video");
      const button = player.querySelector(".play-btn");
      button.addEventListener("click", () => {
        document.querySelectorAll("[data-player] video").forEach((other) => {
          if (other !== video) {
            other.pause();
            other.closest("[data-player]").classList.remove("is-playing");
          }
        });
        player.classList.add("is-playing");
        video.play().catch(() => {
          player.classList.remove("is-playing");
        });
      });
      video.addEventListener("play", () => player.classList.add("is-playing"));
      video.addEventListener("ended", () => {
        player.classList.remove("is-playing");
      });
    });
  }

  async function copyEmail() {
    const status = document.querySelector("[data-copy-status]");
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await Promise.race([
          navigator.clipboard.writeText(site.email),
          new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 700)),
        ]);
        copied = true;
      }
    } catch (error) {
      copied = false;
    }
    if (!copied) {
      const input = document.createElement("textarea");
      input.value = site.email;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.left = "-9999px";
      document.body.appendChild(input);
      input.select();
      copied = document.execCommand("copy");
      input.remove();
    }
    status.textContent = copied ? copy().contact.copied : site.email;
  }

  function closeMenu() {
    mobileNav.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
    document.querySelector("[data-menu-label]").textContent = copy().nav.menu;
  }

  menuBtn.addEventListener("click", () => {
    const open = mobileNav.hidden;
    mobileNav.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
    document.querySelector("[data-menu-label]").textContent = open ? copy().nav.close : copy().nav.menu;
  });

  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  langButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      lang = lang === "ko" ? "en" : "ko";
      localStorage.setItem("kkaemi-lang", lang);
      closeMenu();
      render();
    });
  });

  window.addEventListener("load", () => {
    jumpToHash();
    window.setTimeout(jumpToHash, 300);
  });
  window.addEventListener("hashchange", jumpToHash);

  render();
})();
