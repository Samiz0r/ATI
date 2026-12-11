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

    const footerCopyright = document.getElementById("footer-copyright");
    if (footerCopyright && cfg.copyRight) {
        footerCopyright.textContent = cfg.copyRight;
    }
}

function getLabel(labelConfig, values) {
    if (Array.isArray(labelConfig)) {
        const count = Array.isArray(values) ? values.length : 1;
        const base = count > 1 && labelConfig[1] ? labelConfig[1] : labelConfig[0];
        return `${base}:`;
    }
    return `${labelConfig}:`;
}

function formatValues(values) {
    if (Array.isArray(values)) {
        return values.join(", ");
    }
    return values || "";
}

function addDetailRow(dl, labelText, valueText, highlight = false) {
    const dt = document.createElement("dt");
    dt.textContent = labelText;

    const dd = document.createElement("dd");
    dd.textContent = valueText;

    if (highlight) {
        dt.className = "highlight";
        dd.className = "highlight";
    }

    dl.appendChild(dt);
    dl.appendChild(dd);
}

function renderProfile(prof, cfg) {
    if (!prof || !cfg) return;

    document.title = prof.name || "";

    const photoContainer = document.getElementById("profile-photo");
    if (photoContainer) {
        photoContainer.textContent = "";
        const picture = document.createElement("picture");

        const sourceSmall = document.createElement("source");
        sourceSmall.media = "(max-width: 768px)";
        sourceSmall.srcset = `${prof.ci}/${prof.ci}Small${prof.image_ext}`;

        const img = document.createElement("img");
        img.src = `${prof.ci}/${prof.ci}Big${prof.image_ext}`;
        img.alt = `Foto de ${prof.name}`;

        picture.appendChild(sourceSmall);
        picture.appendChild(img);
        photoContainer.appendChild(picture);
    }

    const nameEl = document.getElementById("profile-name");
    if (nameEl) {
        nameEl.textContent = prof.name || "";
    }

    const descEl = document.getElementById("profile-description");
    if (descEl) {
        descEl.textContent = prof.description || "";
    }

    const detailsEl = document.getElementById("profile-details");
    if (detailsEl) {
        detailsEl.textContent = "";
        addDetailRow(detailsEl, getLabel(cfg.color, prof.color), formatValues(prof.color));
        addDetailRow(detailsEl, getLabel(cfg.book, prof.book), formatValues(prof.book));
        addDetailRow(detailsEl, getLabel(cfg.music, prof.music), formatValues(prof.music));
        addDetailRow(detailsEl, getLabel(cfg.video_game, prof.video_game), formatValues(prof.video_game));
        addDetailRow(detailsEl, getLabel(cfg.language, prof.language), formatValues(prof.language), true);
    }

    const contactEl = document.getElementById("profile-contact");
    if (contactEl && cfg.email && prof.email) {
        contactEl.textContent = "";
        const parts = cfg.email.split("[email]");

        if (parts[0]) {
            contactEl.appendChild(document.createTextNode(parts[0]));
        }

        const link = document.createElement("a");
        link.id = "profile-email";
        link.href = `mailto:${prof.email}`;
        link.textContent = prof.email;
        contactEl.appendChild(link);

        if (parts[1]) {
            contactEl.appendChild(document.createTextNode(parts[1]));
        }
    }
}

function setupSearchRedirect(langInfo) {
    const searchForm = document.getElementById("search-form");
    const searchInput = document.getElementById("search-input");
    if (!searchForm) return;

    searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const query = searchInput ? searchInput.value.trim() : "";
        const nextParams = new URLSearchParams();
        if (query) {
            nextParams.set("q", query);
        }
        if (langInfo.explicit) {
            nextParams.set("lang", langInfo.lang);
        }
        const qs = nextParams.toString();
        window.location.href = qs ? `index.html?${qs}` : "index.html";
    });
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
    setupSearchRedirect(langInfo);

    const params = new URLSearchParams(window.location.search);
    const ci = params.get("ci") || "30180658";

    try {
        await Promise.all([
            loadScript(`conf/config${langInfo.lang}.json`),
            loadScript(`${ci}/profile.json`)
        ]);

        const cfg = typeof config !== "undefined" ? config : null;
        if (cfg) {
            applyConfig(cfg, langInfo);
        }
        if (typeof profile !== "undefined" && cfg) {
            renderProfile(profile, cfg);
        }
    } catch (err) {
        console.error(err);
    }
}

document.addEventListener("DOMContentLoaded", init);
