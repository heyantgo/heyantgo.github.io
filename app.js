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

  function playerMarkup(item, label) {
    return `
      <div class="player" data-player>
        <video playsinline webkit-playsinline preload="metadata" poster="${item.poster}" controls>
          <source src="${item.video}" type="video/mp4" />
        </video>
        <img class="player-poster" src="${item.poster}" alt="" />
        <button class="play-btn" type="button" aria-label="${label}">
          <span></span>
        </button>
      </div>
    `;
  }

  function chartMarkup() {
    const points = site.followerHistory;
    const width = 640;
    const height = 160;
    const padX = 8;
    const padY = 14;
    const max = 3500;
    const coords = points.map((point, index) => {
      const x = padX + (index * (width - padX * 2)) / (points.length - 1);
      const y = height - padY - (point.value / max) * (height - padY * 2);
      return [x, y];
    });
    const line = coords.map((pair, index) => `${index ? "L" : "M"}${pair[0].toFixed(1)},${pair[1].toFixed(1)}`).join(" ");
    const area = `${line} L${coords[coords.length - 1][0].toFixed(1)},${height - padY} L${coords[0][0].toFixed(1)},${height - padY} Z`;
    const dots = coords
      .map((pair) => `<circle cx="${pair[0].toFixed(1)}" cy="${pair[1].toFixed(1)}" r="3.2" fill="#171717" />`)
      .join("");
    return `
      <svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${copy().channel.growth}">
        <path d="${area}" fill="#f4f4f2"></path>
        <path d="${line}" fill="none" stroke="#171717" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path>
        ${dots}
      </svg>
    `;
  }

  function orderedWorks() {
    const order = ["topview-happywan", "pickle-muse"];
    return order.map((id) => site.works.find((work) => work.id === id)).filter(Boolean);
  }

  function render() {
    const c = copy();
    const salary = site.posts[0];
    const featured = site.featured;
    document.documentElement.lang = lang;
    document.title = c.title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", c.description);

    document.querySelector("[data-brand]").textContent = t(site.name);
    document.querySelectorAll("[data-nav]").forEach((link) => {
      link.textContent = c.nav[link.getAttribute("data-nav")];
    });
    document.querySelector("[data-i18n='skip']").textContent = c.skip;
    document.querySelector("[data-menu-label]").textContent = c.nav.menu;
    langButtons.forEach((button) => {
      button.textContent = c.nav.lang;
    });

    const works = orderedWorks();
    app.innerHTML = `
      <section class="hero" id="hero">
        <div class="hero-scene" data-hero-scene>
          <div class="hero-frame">
            <video muted loop playsinline webkit-playsinline autoplay preload="metadata" poster="${site.media.heroScene}" src="${site.media.heroLoop}"></video>
            <button class="hero-play" type="button" aria-label="${c.featuredPlay}">
              <span></span>
            </button>
            <p class="hero-caption">${c.hero.caption}</p>
          </div>
        </div>
        <div class="hero-copy">
          <h1 class="hero-title">${c.hero.title}</h1>
          <p class="hero-byline">${t(site.name)} · ${site.handle}</p>
          <p class="hero-support">${c.hero.support}</p>
          <p class="hero-proof">${c.hero.proof}</p>
          <div class="hero-actions">
            <a class="btn btn-solid" href="#works">${c.hero.works}</a>
            <a class="btn" href="#contact">${c.hero.contact}</a>
          </div>
        </div>
      </section>

      <section class="marks" id="partners" aria-label="${c.partners.title}">
        <div class="marks-row">
          ${site.marks
            .map(
              (mark) => `
                <div class="mark">
                  <strong>${mark.name}</strong>
                  <span>${t(mark.note)}</span>
                </div>`
            )
            .join("")}
        </div>
      </section>

      <section class="section" id="about">
        <div class="wrap intro">
          <div class="intro-photo">
            <img src="${site.media.intro}" alt="" />
          </div>
          <div>
            <p class="kicker">${c.intro.kicker}</p>
            <h2>${c.intro.title.replace(", ", ",<br>")}</h2>
            <p class="body">${c.intro.body}</p>
          </div>
        </div>
      </section>

      <section class="section" id="works">
        <div class="wrap">
          <div class="works-head">
            <p class="kicker">${c.works.kicker}</p>
            <h2>${c.works.title}</h2>
            <p class="lead">${c.works.lead}</p>
          </div>

          <article class="feature">
            <div class="phone">
              <div class="phone-screen">
                <img src="${site.media.cover}" alt="${t(featured.title)}" />
              </div>
            </div>
            <div class="feature-copy">
              ${playerMarkup(featured, c.featuredPlay)}
              <p class="meta">${featured.series} · ${featured.episode} · ${t(featured.duration)}</p>
              <h3>${t(featured.title)}</h3>
              <p class="meta">${t(featured.subtitle)}</p>
              <ul class="facts">
                ${c.works.facts.map((row) => `<li><span>${row[0]}</span><div>${row[1]}</div></li>`).join("")}
              </ul>
              <a class="text-link" href="${featured.href}" target="_blank" rel="noopener">${c.works.open}</a>
            </div>
          </article>

          <div class="work-grid">
            ${works
              .map(
                (work) => `
                  <article class="work-card">
                    ${playerMarkup(work, t(work.title))}
                    <p class="meta">${t(work.meta)}</p>
                    <h3>${t(work.title)}</h3>
                    <a class="text-link" href="${work.href}" target="_blank" rel="noopener">${c.works.open}</a>
                  </article>`
              )
              .join("")}
          </div>

          <div class="stills" aria-label="${c.works.gallery}">
            ${site.stills.map((still) => `<img src="${still.src}" alt="${t(still.alt)}" />`).join("")}
          </div>
        </div>
      </section>

      <section class="section" id="services">
        <div class="wrap">
          <p class="kicker">${c.services.kicker}</p>
          <h2>${c.services.title}</h2>
          <div class="service-grid">
            <article class="service-card">
              <div class="service-media">
                <img src="${site.works.find((work) => work.id === "pickle-muse").poster}" alt="${t(c.services.items[0].title)}" />
              </div>
              <div class="service-body">
                <h3>${c.services.items[0].title}</h3>
                <p>${c.services.items[0].body}</p>
              </div>
            </article>
            <article class="service-card">
              <div class="service-media">
                <img src="${site.media.narinStill}" alt="${t(c.services.items[1].title)}" />
              </div>
              <div class="service-body">
                <h3>${c.services.items[1].title}</h3>
                <p>${c.services.items[1].body}</p>
              </div>
            </article>
            <article class="service-card">
              <div class="service-media">
                <a class="tweet" href="${salary.href}" target="_blank" rel="noopener">
                  <div class="tweet-top">
                    <img src="${site.media.avatar}" alt="" />
                    <div>
                      <strong>${t(site.name)}</strong>
                      <span>${site.handle} · ${salary.date}</span>
                    </div>
                  </div>
                  <p class="tweet-type">${t(salary.type)}</p>
                  <h4>${t(salary.title)}</h4>
                  <div class="tweet-stats">
                    <b>${salary.views}</b>
                    ${c.channel.views} · ${t(salary.engagement)}
                  </div>
                </a>
              </div>
              <div class="service-body">
                <h3>${c.services.items[2].title}</h3>
                <p>${c.services.items[2].body}</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section class="section" id="channel">
        <div class="wrap">
          <p class="kicker">${c.channel.kicker}</p>
          <h2>${c.channel.title}</h2>
          <p class="lead">${c.channel.lead}</p>
          <div class="numbers">
            ${c.stats
              .map(
                (item) => `
                  <div>
                    <strong>${statValue(item.value)}</strong>
                    <span>${item.label} · ${item.detail}</span>
                  </div>`
              )
              .join("")}
          </div>
          <div class="quiet-stats">
            <span>${c.channel.likes} ${site.stats.recentLikes}</span>
            <span>${c.channel.bookmarks} ${site.stats.recentBookmarks}</span>
            <span>${c.channel.avg} ${site.stats.avgLikes}</span>
            <span>${c.channel.recentPeriod}</span>
          </div>
          <div class="chart-block">
            <p class="meta">${c.channel.growth}</p>
            ${chartMarkup()}
            <div class="chart-labels">
              ${site.followerHistory.map((point) => `<span>${point.date}${point.approx ? "*" : ""}</span>`).join("")}
            </div>
          </div>
          <div class="posts">
            <p class="kicker">${c.channel.posts}</p>
            ${site.posts
              .map((post) => {
                const inner = `
                  <div>
                    <h3>${t(post.title)}</h3>
                    <p>${t(post.type)} · ${post.date} · ${t(post.engagement)}</p>
                  </div>
                  <b>${post.views}</b>`;
                return post.href
                  ? `<a class="post" href="${post.href}" target="_blank" rel="noopener">${inner}</a>`
                  : `<div class="post">${inner}</div>`;
              })
              .join("")}
          </div>
        </div>
      </section>

      <section class="section" id="contact">
        <div class="wrap contact-box">
          <div>
            <p class="kicker">${c.contact.kicker}</p>
            <h2>${c.contact.title}</h2>
            <p class="lead">${c.contact.lead}</p>
            <div class="mail-row">
              <a class="btn btn-solid" href="${site.links.mailto}">${c.contact.mail}</a>
              <button class="btn" type="button" data-copy>${c.contact.copy}</button>
            </div>
          </div>
          <div class="contact-links">
            <a href="${site.links.x}" target="_blank" rel="noopener">X ${site.handle}</a>
            <a href="${site.links.instagram}" target="_blank" rel="noopener">Instagram ${site.instagram}</a>
            <a href="${site.links.mailto}">${site.email}</a>
          </div>
        </div>
      </section>

      <footer class="site-footer">
        <div class="wrap">${c.footer}</div>
      </footer>
    `;

    bindPlayers();
    bindHero();
    const copyBtn = app.querySelector("[data-copy]");
    if (copyBtn) copyBtn.addEventListener("click", () => copyEmail(copyBtn));
  }

  function bindHero() {
    const scene = app.querySelector("[data-hero-scene]");
    if (!scene) return;
    const video = scene.querySelector("video");
    const playBtn = scene.querySelector(".hero-play");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const showPaused = () => scene.classList.add("is-paused");
    const hidePaused = () => scene.classList.remove("is-paused");

    const playMutedLoop = () => {
      scene.classList.remove("is-watching");
      video.muted = true;
      video.loop = true;
      video.controls = false;
      if (!video.getAttribute("src") || !video.getAttribute("src").includes("narin-ep01-hero")) {
        video.src = site.media.heroLoop;
      }
      video.play().then(hidePaused).catch(showPaused);
    };

    const playEpisode = () => {
      scene.classList.add("is-watching");
      hidePaused();
      video.loop = false;
      video.muted = false;
      video.controls = true;
      video.src = site.featured.video;
      video.play().catch(() => {
        video.muted = true;
        video.play().catch(showPaused);
      });
    };

    video.addEventListener("playing", hidePaused);
    video.addEventListener("pause", () => {
      if (!video.ended) showPaused();
    });
    video.addEventListener("ended", () => {
      scene.classList.remove("is-watching");
      playMutedLoop();
    });
    playBtn.addEventListener("click", (event) => {
      event.preventDefault();
      playEpisode();
    });
    video.addEventListener("click", () => {
      if (!scene.classList.contains("is-watching")) playEpisode();
    });

    if (reduceMotion) {
      video.pause();
      showPaused();
    } else {
      playMutedLoop();
    }
  }

  function bindPlayers() {
    app.querySelectorAll("[data-player]").forEach((player) => {
      const video = player.querySelector("video");
      const button = player.querySelector(".play-btn");
      button.addEventListener("click", () => {
        player.classList.add("is-playing");
        video.play().catch(() => {});
      });
      video.addEventListener("play", () => player.classList.add("is-playing"));
    });
  }

  async function copyEmail(button) {
    const label = copy().contact;
    try {
      await navigator.clipboard.writeText(site.email);
    } catch (error) {
      const field = document.createElement("textarea");
      field.value = site.email;
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    button.textContent = label.copied;
    window.setTimeout(() => {
      button.textContent = label.copy;
    }, 1600);
  }

  function closeMenu() {
    mobileNav.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
  }

  menuBtn.addEventListener("click", () => {
    const open = mobileNav.hidden;
    mobileNav.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  mobileNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });
  langButtons.forEach((button) => {
    button.addEventListener("click", () => {
      lang = lang === "ko" ? "en" : "ko";
      localStorage.setItem("kkaemi-lang", lang);
      closeMenu();
      render();
    });
  });

  render();
})();
