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

function applyConfig(cfg) {
    if (!cfg) return;

    const siteTitle = Array.isArray(cfg.site) ? cfg.site.join("") : "";
    document.title = cfg.semester ? `${siteTitle} - ${cfg.semester}` : siteTitle;

    renderLogo(document.getElementById("nav-logo"), cfg.site);

    const searchInput = document.getElementById("search-input");
    if (searchInput && cfg.name) {
        searchInput.placeholder = `${cfg.name}...`;
    }

    const searchBtn = document.getElementById("search-btn");
    if (searchBtn && cfg.search) {
        searchBtn.textContent = cfg.search;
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

function init() {
    if (typeof config !== "undefined") {
        applyConfig(config);
    }
}

document.addEventListener("DOMContentLoaded", init);
