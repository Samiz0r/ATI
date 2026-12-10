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

function createProfileCard(item) {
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
        window.location.href = `profile.html?ci=${encodeURIComponent(item.ci)}`;
    });

    return card;
}

function renderProfiles(list) {
    const grid = document.getElementById("students-grid");
    if (!grid || !Array.isArray(list)) return;

    grid.textContent = "";
    list.forEach((item) => {
        grid.appendChild(createProfileCard(item));
    });
}

function init() {
    if (typeof config !== "undefined") {
        applyConfig(config);
    }
    if (typeof profiles !== "undefined") {
        renderProfiles(profiles);
    }
}

document.addEventListener("DOMContentLoaded", init);
