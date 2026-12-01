const $ = (selector) => document.querySelector(selector);
const STORAGE_KEY = "calebSinsuPortfolioV2";
const defaultData = {
  bio: "",
  email: "",
  links: { youtube: "https://youtube.com/@sniperkingtrading?si=T-wFDtAZsuSRj_P6", instagram: "", tiktok: "", github: "" },
  projects: []
};

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return { ...defaultData, ...(saved || {}), links: { ...defaultData.links, ...(saved?.links || {}) }, projects: Array.isArray(saved?.projects) ? saved.projects : [] };
  } catch {
    return structuredClone(defaultData);
  }
}
let data = loadData();

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  renderProjects();
  renderSocialLinks();
}
function safeUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
}
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[char]));
}
function renderProjects() {
  const list = $("#projectList");
  const hint = $("#emptyHint");
  list.innerHTML = "";
  hint.hidden = data.projects.length > 0;
  data.projects.forEach((project, index) => {
    const article = document.createElement("article");
    article.className = "project-row";
    const tags = (project.tags || "").split(",").map(tag => tag.trim()).filter(Boolean).slice(0, 5);
    const url = safeUrl(project.url || "");
    article.innerHTML = `
      <div class="project-index">${String(index + 1).padStart(2, "0")}</div>
      <div class="project-info">
        <p class="project-type">RÉALISATION PERSONNELLE</p>
        <h3>${escapeHTML(project.title)}</h3>
        <p>${escapeHTML(project.description)}</p>
        <div class="tags">${tags.map(tag => `<span>${escapeHTML(tag)}</span>`).join("")}</div>
      </div>
      <div class="project-status">AJOUTÉ</div>
      ${url ? `<a class="project-arrow" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer" aria-label="Ouvrir le projet">↗</a>` : `<span class="project-arrow">✦</span>`}`;
    list.appendChild(article);
  });
  renderManagerProjects();
}
function renderManagerProjects() {
  const list = $("#managerProjectList");
  if (!data.projects.length) {
    list.innerHTML = '<p class="small-note">Aucune réalisation ajoutée pour le moment.</p>';
    return;
  }
  list.innerHTML = "";
  data.projects.forEach((project, index) => {
    const row = document.createElement("div");
    row.className = "manager-project";
    row.innerHTML = `<span>${escapeHTML(project.title)}</span><button type="button" class="delete-project" data-index="${index}">Supprimer</button>`;
    list.appendChild(row);
  });
  list.querySelectorAll(".delete-project").forEach(button => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.index);
      if (Number.isInteger(index) && confirm("Supprimer cette réalisation de ce navigateur ?")) {
        data.projects.splice(index, 1);
        saveData();
      }
    });
  });
}
function renderProfileBio() {
  const bioElement = $("#customBio");
  if (!bioElement) return;
  const bio = (data.bio || "").trim();
  bioElement.textContent = bio;
  bioElement.hidden = !bio;
}
function renderSocialLinks() {
  const container = $("#socialLinks");
  const entries = [
    ["YouTube", data.links.youtube], ["Instagram", data.links.instagram],
    ["TikTok", data.links.tiktok], ["GitHub", data.links.github]
  ].filter(([, url]) => safeUrl(url));
  container.innerHTML = entries.length
    ? entries.map(([label, url]) => `<a href="${escapeHTML(safeUrl(url))}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`).join("")
    : "<span>Réseaux sociaux et chaîne YouTube : liens à ajouter depuis l'espace de gestion.</span>";
  const emailLink = $("#emailLink");
  if (data.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    emailLink.href = `mailto:${data.email}`;
    emailLink.hidden = false;
  } else {
    emailLink.href = "mailto:tonadresse@email.com";
    emailLink.title = "Ajoute ton adresse e-mail depuis Gérer mon portfolio";
  }
}
function fillProfileForm() {
  $("#bioInput").value = data.bio || "";
  $("#emailInput").value = data.email || "";
  $("#youtubeInput").value = data.links.youtube || "";
  $("#instagramInput").value = data.links.instagram || "";
  $("#tiktokInput").value = data.links.tiktok || "";
  $("#githubInput").value = data.links.github || "";
}

// Navigation mobile
const menuToggle = $("#menuToggle");
const navMenu = $("#navMenu");
menuToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll(".nav-link").forEach(link => link.addEventListener("click", () => {
  navMenu.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

// Barre de progression
window.addEventListener("scroll", () => {
  const total = document.documentElement.scrollHeight - window.innerHeight;
  $("#progressBar").style.width = `${total > 0 ? window.scrollY / total * 100 : 0}%`;
});

// Apparition au défilement
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
  }), { threshold: 0.1 });
  document.querySelectorAll(".reveal").forEach(element => observer.observe(element));
} else {
  document.querySelectorAll(".reveal").forEach(element => element.classList.add("visible"));
}

// Espace d'édition
const dialog = $("#managerDialog");
$("#openManager").addEventListener("click", () => { fillProfileForm(); renderManagerProjects(); dialog.showModal(); });
$("#closeManager").addEventListener("click", () => dialog.close());

$("#profileForm").addEventListener("submit", event => {
  event.preventDefault();
  data.bio = $("#bioInput").value.trim();
  data.email = $("#emailInput").value.trim();
  data.links = {
    youtube: $("#youtubeInput").value.trim(),
    instagram: $("#instagramInput").value.trim(),
    tiktok: $("#tiktokInput").value.trim(),
    github: $("#githubInput").value.trim()
  };
  saveData();
  alert("Tes informations ont été enregistrées dans ce navigateur.");
});
$("#projectForm").addEventListener("submit", event => {
  event.preventDefault();
  const title = $("#projectTitle").value.trim();
  const description = $("#projectDescription").value.trim();
  if (!title || !description) return;
  data.projects.unshift({
    title, description,
    tags: $("#projectTags").value.trim(),
    url: safeUrl($("#projectUrl").value.trim())
  });
  saveData();
  $("#projectForm").reset();
  alert("Réalisation ajoutée !");
});
$("#exportData").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "caleb-portfolio-donnees.json";
  link.click();
  URL.revokeObjectURL(url);
});
$("#resetData").addEventListener("click", () => {
  if (confirm("Effacer les informations et réalisations enregistrées dans ce navigateur ?")) {
    data = structuredClone(defaultData);
    saveData();
    fillProfileForm();
  }
});

$("#year").textContent = new Date().getFullYear();
renderProjects();
renderSocialLinks();
