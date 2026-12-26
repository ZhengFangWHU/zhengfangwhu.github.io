(() => {
  "use strict";
  const data = siteData;
  const byId = id => document.getElementById(id);
  function node(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  }

  function icon(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS(svg.namespaceURI, "use");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", "#i-" + name);
    svg.append(use);
    return svg;
  }

  function link(label, url, className) {
    const el = node("a", className, label);
    el.href = url;
    return el;
  }

  function profileLink(item) {
    const a = link(item.label, item.url, item.primary ? "btn primary" : "btn");
    a.prepend(icon(item.icon));
    return a;
  }

  byId("profile-name").textContent = data.name;
  byId("profile-title").textContent = data.title;
  const employer = data.experience[0].place;
  const bio = byId("profile-bio");
  bio.textContent = data.bio;
  if (employer && data.bio.includes(employer)) {
    const start = data.bio.indexOf(employer);
    bio.replaceChildren(data.bio.slice(0, start), node("strong", "", employer),
      data.bio.slice(start + employer.length));
  }
  byId("profile-interests").textContent = data.interests;
  byId("profile-links").replaceChildren(...data.links.map(profileLink));
  byId("footer-text").textContent = data.footerText;

  for (const item of data.research) {
    const article = node("article", "research-item");
    article.append(icon(item.icon), node("h3", "", item.title), node("p", "", item.description));
    byId("research-list").append(article);
  }

  function paperItem(paper) {
    const item = node("li", "pub-item");
    const heading = node("h4", "pub-title");
    const url = paper.links.Preprint || paper.links.Official || paper.links.Scholar;
    heading.append(url ? link(paper.title, url) : paper.title);
    const authors = node("p", "pub-authors");
    paper.authors.split(", ").forEach((name, i) => {
      if (i) authors.append(", ");
      authors.append(name === data.name || name === "Z Fang" ? node("strong", "", name) : name);
    });
    const venue = node("p", "pub-venue");
    for (const part of paper.venue.split(/(\([^)]+\))/)) {
      venue.append(part.startsWith("(") ? node("strong", "", part) : part);
    }
    const resources = node("div", "pub-links");
    for (const [label, href] of Object.entries(paper.links)) {
      if (!href) continue;
      const a = link(label, href);
      a.setAttribute("aria-label", label + " for " + paper.title);
      a.append(icon("arrow"));
      resources.append(a);
    }
    item.append(heading, authors, venue, resources);
    return item;
  }

  const groups = data.publications.filter(group => group.papers.length);
  const filters = byId("year-filter");
  const catalog = byId("publication-container");
  for (const group of groups) {
    const row = node("div", "pub-group");
    row.dataset.year = String(group.year);
    const list = node("ol", "pub-list");
    list.append(...group.papers.map(paperItem));
    row.append(node("h3", "pub-year", group.year), list);
    catalog.append(row);
  }
  for (const year of ["All", ...groups.map(group => String(group.year))]) {
    const button = node("button", "", year);
    button.type = "button";
    button.setAttribute("aria-controls", catalog.id);
    button.setAttribute("aria-pressed", String(year === "All"));
    button.addEventListener("click", () => {
      for (const sibling of filters.children) {
        sibling.setAttribute("aria-pressed", String(sibling === button));
      }
      for (const group of catalog.children) {
        group.hidden = year !== "All" && group.dataset.year !== year;
      }
      const count = catalog.querySelectorAll(".pub-group:not([hidden]) .pub-item").length;
      byId("paper-status").textContent = count + " publications" + (year === "All" ? "" : " in " + year);
    });
    filters.append(button);
  }
  const scholar = data.links.find(item => item.icon === "scholar");
  byId("publications-note").textContent = data.publicationsNote;
  if (scholar) {
    const more = link("Google Scholar", scholar.url);
    more.append(icon("arrow"));
    byId("publications-note").append(" ", more);
  }

  for (const job of data.experience) {
    const article = node("article", "job");
    const details = node("div");
    const heading = node("h3", "job-heading", job.place);
    heading.append(node("span", "", job.title));
    details.append(heading);
    if (job.detail) details.append(node("p", "", job.detail));
    article.append(node("p", "date", job.date.replace(" - ", " – ")), details);
    byId("experience-list").append(article);
  }
  for (const degree of data.education) {
    const article = node("article", "degree");
    const split = degree.place.lastIndexOf(", ");
    const school = split < 0 ? "" : degree.place.slice(0, split);
    const university = split < 0 ? degree.place : degree.place.slice(split + 2);
    const institution = node("p", "school", university);
    if (school) institution.append(node("span", "", school));
    article.append(node("h3", "", degree.title), institution);
    if (degree.detail) article.append(node("p", "advisor", degree.detail));
    byId("education-list").append(article);
  }

  // Coalesce the same venue across years, without changing the source records.
  const service = new Map();
  for (const record of data.service) {
    if (!service.has(record.title)) service.set(record.title, new Map());
    const venues = service.get(record.title);
    const name = record.place.replace(/, \d{4}$/, "");
    if (!venues.has(name)) venues.set(name, new Set());
    venues.get(name).add(record.date);
  }
  for (const [role, venues] of service) {
    const row = node("div", "service-row");
    const list = node("ul");
    for (const [name, years] of venues) {
      const entry = node("li");
      entry.append(node("span", "", name), node("span", "date", [...years].sort().join(", ")));
      list.append(entry);
    }
    row.append(node("h3", "", role), list);
    byId("service-list").append(row);
  }

  const contact = byId("contact-list");
  const email = data.contact.find(c => c.url.startsWith("mailto:"));
  if (email) {
    const group = node("div", "email-group");
    const address = link(email.value, email.url);
    address.prepend(icon("email"));
    group.append(address);
    if (navigator.clipboard?.writeText) {
      const copy = node("button", "icon-btn copy");
      copy.title = "Copy email address";
      copy.setAttribute("aria-label", copy.title);
      copy.append(icon("copy"));
      const result = node("span", "copy-result");
      result.setAttribute("aria-hidden", "true");
      let timer;
      copy.addEventListener("click", async () => {
        let message;
        try {
          await navigator.clipboard.writeText(email.value);
          message = "Email copied";
        } catch {
          message = "Select the address to copy it";
        }
        byId("copy-status").textContent = result.textContent = message;
        clearTimeout(timer);
        timer = setTimeout(() => {
          byId("copy-status").textContent = result.textContent = "";
        }, 2400);
      });
      group.append(copy, result);
    }
    contact.append(group);
  }
  for (const item of data.links.filter(entry => !entry.url.startsWith("mailto:"))) {
    const a = link(item.label, item.url);
    a.append(icon("arrow"));
    contact.append(a);
  }

  const theme = byId("theme-toggle");
  const root = document.documentElement;
  theme.setAttribute("aria-pressed", String(root.dataset.theme === "dark"));
  theme.addEventListener("click", () => {
    const dark = root.dataset.theme !== "dark";
    root.dataset.theme = dark ? "dark" : "light";
    theme.setAttribute("aria-pressed", String(dark));
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
  });

  const menu = byId("menu-btn");
  const nav = byId("nav-links");
  const bar = document.querySelector(".nav");
  function toggleMenu(open) {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  }
  menu.addEventListener("click", () => toggleMenu(!nav.classList.contains("open")));
  document.addEventListener("click", event => {
    if (!menu.contains(event.target) && nav.classList.contains("open")) toggleMenu(false);
  });
  document.addEventListener("focusin", event => {
    if (!bar.contains(event.target) && nav.classList.contains("open")) toggleMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      toggleMenu(false);
      menu.focus();
    }
  });

  // Keep native fragment navigation so links can be bookmarked and shared.
  const anchors = [...nav.querySelectorAll("a")];
  const sections = anchors.map(a => byId(a.hash.slice(1)));
  let current;
  function highlight() {
    const threshold = bar.offsetHeight + 32;
    let section = sections[0];
    for (const candidate of sections) {
      if (candidate.getBoundingClientRect().top <= threshold) section = candidate;
    }
    if (scrollY + innerHeight >= root.scrollHeight - 2) {
      const target = sections.find(el => "#" + el.id === location.hash);
      section = target && target.getBoundingClientRect().top >= threshold - 34
        ? target : sections[sections.length - 1];
    }
    if (section === current) return;
    current = section;
    anchors.forEach((a, index) => {
      if (sections[index] === current) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", highlight, { passive: true });
  window.addEventListener("resize", highlight);
  window.addEventListener("hashchange", highlight);
  highlight();
})();
