const SUPPORTED_LANGS = ["ES", "EN", "PT"];

function loadScript(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = src;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
        document.head.appendChild(script);
    });
}

function getLangParam() {
    const params = new URLSearchParams(window.location.search);
    const raw = (params.get("lang") || params.get("language") || params.get("lenguaje") || "").trim().toUpperCase();
    const isValid = SUPPORTED_LANGS.includes(raw);
    return {
        lang: isValid ? raw : "ES",
        explicit: isValid
    };
}

function normalizeText(value) {
    return (value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function renderLogo(logoEl, siteParts) {
    if (!logoEl || !Array.isArray(siteParts)) return;
    logoEl.textContent = "";
    logoEl.appendChild(document.createTextNode(siteParts[0] || ""));
    if (siteParts[1]) {
        const span = document.createElement("span");
        span.textContent = siteParts[1];
        logoEl.appendChild(span);
    }
    if (siteParts[2]) {
        logoEl.appendChild(document.createTextNode(siteParts[2]));
    }
}

function applyConfig(cfg, langInfo) {
    if (!cfg) return;

    const siteTitle = Array.isArray(cfg.site) ? cfg.site.join("") : "";
    document.title = cfg.semester ? `${siteTitle} - ${cfg.semester}` : siteTitle;

    const logoEl = document.getElementById("nav-logo");
    renderLogo(logoEl, cfg.site);
    if (logoEl) {
        logoEl.href = langInfo.explicit ? `index.html?lang=${encodeURIComponent(langInfo.lang)}` : "index.html";
    }

    const searchInput = document.getElementById("search-input");
    if (searchInput && cfg.name) {
        searchInput.placeholder = `${cfg.name}...`;
    }

    const searchBtn = document.getElementById("search-btn");
    if (searchBtn && cfg.search) {
        searchBtn.textContent = cfg.search;
    }

    const profileLabel = document.getElementById("nav-profile-label");
    if (profileLabel && cfg.profile) {
        profileLabel.textContent = cfg.profile;
    }

    const navUser = document.getElementById("nav-user");
    if (navUser) {
        const userParams = new URLSearchParams();
        userParams.set("ci", "30180658");
        if (langInfo.explicit) {
            userParams.set("lang", langInfo.lang);
        }
        navUser.href = `profile.html?${userParams.toString()}`;
    }

    const semesterTitle = document.getElementById("semester-title");
    if (semesterTitle && cfg.semester) {
        semesterTitle.textContent = cfg.semester;
    }

    const footerCopyright = document.getElementById("footer-copyright");
    if (footerCopyright && cfg.copyRight) {
        footerCopyright.textContent = cfg.copyRight;
    }
}

function createProfileCard(item, langInfo) {
    const card = document.createElement("article");
    card.className = "student-card";

    const photoWrap = document.createElement("div");
    photoWrap.className = "student-photo";

    const picture = document.createElement("picture");
    const sourceSmall = document.createElement("source");
    sourceSmall.media = "(max-width: 768px)";
    sourceSmall.srcset = `${item.ci}/${item.ci}Small${item.image_ext}`;

    const img = document.createElement("img");
    img.src = `${item.ci}/${item.ci}Big${item.image_ext}`;
    img.alt = item.name;

    picture.appendChild(sourceSmall);
    picture.appendChild(img);
    photoWrap.appendChild(picture);

    const nameEl = document.createElement("p");
    nameEl.className = "student-name";
    nameEl.textContent = item.name;

    const barEl = document.createElement("div");
    barEl.className = "student-bar";

    card.appendChild(photoWrap);
    card.appendChild(nameEl);
    card.appendChild(barEl);

    card.addEventListener("click", () => {
        const nextParams = new URLSearchParams();
        nextParams.set("ci", item.ci);
        if (langInfo.explicit) {
            nextParams.set("lang", langInfo.lang);
        }
        window.location.href = `profile.html?${nextParams.toString()}`;
    });

    return card;
}

function renderNoResults(noResultsEl, template, query) {
    if (!noResultsEl) return;
    noResultsEl.textContent = "";
    const text = template || "No hay perfiles que tengan en su nombre: [query]";
    const parts = text.split("[query]");

    if (parts[0]) {
        noResultsEl.appendChild(document.createTextNode(parts[0]));
    }

    const strong = document.createElement("strong");
    strong.textContent = query;
    noResultsEl.appendChild(strong);

    if (parts[1]) {
        noResultsEl.appendChild(document.createTextNode(parts[1]));
    }

    noResultsEl.hidden = false;
}

function renderProfiles(list, langInfo, cfg, rawQuery = "") {
    const grid = document.getElementById("students-grid");
    const noResultsEl = document.getElementById("no-results");
    if (!grid || !Array.isArray(list)) return;

    grid.textContent = "";

    if (list.length === 0) {
        renderNoResults(noResultsEl, cfg ? cfg.noResults : "", rawQuery.trim());
        return;
    }

    if (noResultsEl) {
        noResultsEl.hidden = true;
    }

    list.forEach((item) => {
        grid.appendChild(createProfileCard(item, langInfo));
    });
}

function filterAndRender(allProfiles, query, langInfo, cfg) {
    const normalizedQuery = normalizeText(query);
    if (!normalizedQuery) {
        renderProfiles(allProfiles, langInfo, cfg, "");
        return;
    }

    const filtered = allProfiles.filter((item) =>
        normalizeText(item.name).includes(normalizedQuery)
    );
    renderProfiles(filtered, langInfo, cfg, query);
}

function setupMobileMenu() {
    const nav = document.getElementById("main-nav");
    const menuBtn = document.getElementById("nav-menu");
    if (!nav || !menuBtn) return;

    menuBtn.addEventListener("click", () => {
        const isOpen = nav.classList.toggle("menu-open");
        menuBtn.setAttribute("aria-expanded", String(isOpen));
    });
}

async function init() {
    const langInfo = getLangParam();
    document.documentElement.lang = langInfo.lang.toLowerCase();
    setupMobileMenu();

    let cfg = null;
    try {
        await loadScript(`conf/config${langInfo.lang}.json`);
        if (typeof config !== "undefined") {
            cfg = config;
            applyConfig(cfg, langInfo);
        }
    } catch (err) {
        console.error(err);
    }

    const allProfiles = typeof profiles !== "undefined" && Array.isArray(profiles) ? profiles : [];
    const searchForm = document.getElementById("search-form");
    const searchInput = document.getElementById("search-input");

    const params = new URLSearchParams(window.location.search);
    const initialQuery = params.get("q") || "";

    if (searchInput && initialQuery) {
        searchInput.value = initialQuery;
    }

    filterAndRender(allProfiles, initialQuery, langInfo, cfg);

    if (searchInput) {
        searchInput.addEventListener("input", () => {
            filterAndRender(allProfiles, searchInput.value, langInfo, cfg);
        });
    }

    if (searchForm) {
        searchForm.addEventListener("submit", (event) => {
            event.preventDefault();
            filterAndRender(allProfiles, searchInput ? searchInput.value : "", langInfo, cfg);
        });
    }
}

document.addEventListener("DOMContentLoaded", init);
