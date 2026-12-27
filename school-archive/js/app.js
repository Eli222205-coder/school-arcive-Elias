const DATA_URL = "data/projects.json";

const elements = {
  search: document.querySelector("#search"),
  year: document.querySelector("#year-filter"),
  subject: document.querySelector("#subject-filter"),
  sort: document.querySelector("#sort-filter"),
  groups: document.querySelector("#project-groups"),
  empty: document.querySelector("#empty-state"),
  count: document.querySelector("#result-count"),
  chips: document.querySelector("#active-filters"),
  dialog: document.querySelector("#project-dialog")
};

let projects = [];

const formatDate = (value) => {
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }).format(date);
};

function uniqueSorted(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "de"));
}

function populateFilters() {
  uniqueSorted(projects.map(p => p.schoolYear)).reverse().forEach(value => {
    elements.year.add(new Option(value, value));
  });
  uniqueSorted(projects.map(p => p.subject)).forEach(value => {
    elements.subject.add(new Option(value, value));
  });
  document.querySelector("#hero-project-count").textContent = projects.length;
  document.querySelector("#hero-year-count").textContent = uniqueSorted(projects.map(p => p.schoolYear)).length;
  document.querySelector("#hero-subject-count").textContent = uniqueSorted(projects.map(p => p.subject)).length;
  document.querySelector("#current-year").textContent = new Date().getFullYear();
}

function getFilteredProjects() {
  const query = elements.search.value.trim().toLocaleLowerCase("de");
  let result = projects.filter(project => {
    const matchesText = !query || [project.title, project.description, project.subject, ...(project.tags || [])]
      .join(" ").toLocaleLowerCase("de").includes(query);
    return matchesText
      && (!elements.year.value || project.schoolYear === elements.year.value)
      && (!elements.subject.value || project.subject === elements.subject.value);
  });

  if (elements.sort.value === "newest") result.sort((a, b) => b.date.localeCompare(a.date));
  if (elements.sort.value === "oldest") result.sort((a, b) => a.date.localeCompare(b.date));
  if (elements.sort.value === "title") result.sort((a, b) => a.title.localeCompare(b.title, "de"));
  return result;
}

function renderChips() {
  elements.chips.innerHTML = "";
  const active = [
    ["search", elements.search.value, "Suche"],
    ["year", elements.year.value, "Schuljahr"],
    ["subject", elements.subject.value, "Fach"]
  ].filter(([, value]) => value);
  active.forEach(([key, value, label]) => {
    const button = document.createElement("button");
    button.className = "filter-chip";
    button.textContent = `${label}: ${value} ×`;
    button.addEventListener("click", () => {
      if (key === "search") elements.search.value = "";
      else elements[key].value = "";
      render();
    });
    elements.chips.append(button);
  });
}

function createCard(project) {
  const card = document.createElement("article");
  card.className = "project-card";
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `${project.title}, Details öffnen`);

  const top = document.createElement("div");
  top.className = "card-top";
  const subject = document.createElement("span");
  subject.className = "subject-tag";
  subject.textContent = project.subject;
  const date = document.createElement("span");
  date.className = "card-date";
  date.textContent = formatDate(project.date);
  top.append(subject, date);

  const title = document.createElement("h4");
  title.textContent = project.title;
  const description = document.createElement("p");
  description.textContent = project.description;
  const status = document.createElement("span");
  status.className = `status${project.status === "Geplant" ? " planned" : ""}`;
  status.textContent = project.status || "Dokumentiert";
  const arrow = document.createElement("span");
  arrow.className = "card-arrow";
  arrow.textContent = "↗";
  card.append(top, title, description, status, arrow);
  card.addEventListener("click", () => openProject(project));
  card.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openProject(project);
    }
  });
  return card;
}

function render() {
  const filtered = getFilteredProjects();
  elements.groups.innerHTML = "";
  elements.count.textContent = filtered.length;
  elements.empty.hidden = filtered.length !== 0;
  elements.groups.hidden = filtered.length === 0;
  renderChips();

  const grouped = new Map();
  filtered.forEach(project => {
    if (!grouped.has(project.schoolYear)) grouped.set(project.schoolYear, []);
    grouped.get(project.schoolYear).push(project);
  });

  [...grouped.entries()]
    .sort(([a], [b]) => b.localeCompare(a, "de"))
    .forEach(([year, items]) => {
      const section = document.createElement("section");
      section.className = "year-group";
      const heading = document.createElement("div");
      heading.className = "year-heading";
      const title = document.createElement("h3");
      title.textContent = year;
      const count = document.createElement("span");
      count.textContent = `${items.length} ${items.length === 1 ? "PROJEKT" : "PROJEKTE"}`;
      const rule = document.createElement("div");
      rule.className = "year-rule";
      heading.append(title, count, rule);
      const grid = document.createElement("div");
      grid.className = "project-grid";
      items.forEach(project => grid.append(createCard(project)));
      section.append(heading, grid);
      elements.groups.append(section);
    });
}

function openProject(project) {
  document.querySelector("#dialog-meta").textContent =
    `${project.schoolYear}  /  ${project.subject}  /  ${formatDate(project.date)}`;
  document.querySelector("#dialog-title").textContent = project.title;
  document.querySelector("#dialog-description").textContent = project.description;
  const tags = document.querySelector("#dialog-tags");
  tags.innerHTML = "";
  (project.tags || []).forEach(tag => {
    const item = document.createElement("span");
    item.textContent = tag;
    tags.append(item);
  });
  const files = document.querySelector("#dialog-files");
  files.innerHTML = "";
  (project.files || []).forEach(file => {
    const link = document.createElement("a");
    link.href = file.url;
    link.textContent = `↓  ${file.label}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    files.append(link);
  });
  if (!project.files || project.files.length === 0) {
    const note = document.createElement("p");
    note.textContent = "Für dieses Projekt sind noch keine Dateien hinterlegt.";
    files.append(note);
  }
  elements.dialog.showModal();
}

[elements.search, elements.year, elements.subject, elements.sort].forEach(element => {
  element.addEventListener(element === elements.search ? "input" : "change", render);
});
document.querySelector("#reset-filters").addEventListener("click", () => {
  elements.search.value = "";
  elements.year.value = "";
  elements.subject.value = "";
  elements.sort.value = "newest";
  render();
});
document.querySelector("#dialog-close").addEventListener("click", () => elements.dialog.close());
elements.dialog.addEventListener("click", event => {
  if (event.target === elements.dialog) elements.dialog.close();
});
document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    elements.search.focus();
  }
});

fetch(DATA_URL)
  .then(response => {
    if (!response.ok) throw new Error("Projektdatei konnte nicht geladen werden.");
    return response.json();
  })
  .then(data => {
    projects = data.projects || [];
    populateFilters();
    render();
  })
  .catch(error => {
    console.error(error);
    elements.groups.innerHTML = "<p class='section-subtitle'>Die Projektdaten konnten nicht geladen werden. Prüfe data/projects.json.</p>";
  });
