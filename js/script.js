/* =========================================================
   PORTFOLIO SCRIPT: Muhamed Aslam C
   Plain JavaScript only. No libraries.
   Features:
    1. Helpers (toast message, safe storage)
    2. Dark / light theme toggle
    3. Hamburger menu
    4. Smooth scrolling (CSS + small JS for menu closing)
    5. Active navigation highlighting
    6. Scroll reveal animations
    7. Typing animation
    8. Back-to-top button
    9. Editable skills
   10. Achievement filter
   11. Project cards (details + placeholder links)
   12. Certificate preview modal
   13. Contact form validation
   ========================================================= */

// Tell CSS that JavaScript is running (so reveal animations only hide things when JS works)
document.documentElement.classList.add("js");

/* ---------- 1. HELPERS ---------- */

// Shortcuts so the code below is easier to read
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));

// Browsers can block localStorage (private mode, file:// in some cases),
// so we wrap it in try/catch and the site still works without it.
function saveData(key, value) {
  try { localStorage.setItem(key, value); } catch (error) { /* ignore */ }
}
function loadData(key) {
  try { return localStorage.getItem(key); } catch (error) { return null; }
}
function removeData(key) {
  try { localStorage.removeItem(key); } catch (error) { /* ignore */ }
}

// Small popup message at the bottom of the screen
const toastBox = $("#toast");
let toastTimer;
function showToast(message) {
  toastBox.textContent = message;
  toastBox.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastBox.classList.remove("show"), 3200);
}

// Footer year
$("#year").textContent = new Date().getFullYear();

/* ---------- 2. DARK / LIGHT THEME ---------- */
const root = document.documentElement;
const themeBtn = $("#theme-toggle");
const themeIcon = $("#theme-icon");

function applyTheme(theme) {
  if (theme === "light") {
    root.setAttribute("data-theme", "light");
    themeIcon.textContent = "☾";
    themeBtn.setAttribute("aria-label", "Switch to dark mode");
  } else {
    root.removeAttribute("data-theme");
    themeIcon.textContent = "☀";
    themeBtn.setAttribute("aria-label", "Switch to light mode");
  }
}
// Use the saved choice, otherwise start in dark mode (the main design)
applyTheme(loadData("theme") === "light" ? "light" : "dark");

themeBtn.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
  applyTheme(next);
  saveData("theme", next);
});

/* ---------- 3. HAMBURGER MENU ---------- */
const hamburger = $("#hamburger");
const navLinks = $("#nav-links");

function setMenu(open) {
  navLinks.classList.toggle("open", open);
  hamburger.setAttribute("aria-expanded", String(open));
  hamburger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
hamburger.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));

// Close the menu after choosing a link, or when Escape is pressed
$$(".nav-link").forEach(link => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") { setMenu(false); closeModal(); }
});

/* ---------- 4. SMOOTH SCROLLING ----------
   CSS (scroll-behavior: smooth) does the work. Links with href="#"
   would jump to the top, so we handle those placeholder links in section 11. */

/* ---------- 5. ACTIVE NAV HIGHLIGHT ---------- */
const sections = $$("main section[id]");
const navItems = $$(".nav-link");

function updateActiveLink() {
  // A section is "current" once its top passes a line 35% down the screen
  const line = window.scrollY + window.innerHeight * 0.35;
  let currentId = sections[0].id;
  sections.forEach(section => {
    if (section.offsetTop <= line) currentId = section.id;
  });
  navItems.forEach(link => {
    const isActive = link.getAttribute("href") === "#" + currentId;
    link.classList.toggle("active", isActive);
    if (isActive) link.setAttribute("aria-current", "true"); else link.removeAttribute("aria-current");
  });
}

/* ---------- 6. SCROLL REVEAL ---------- */
const revealItems = $$(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);   // animate only once
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item, index) => {
    // Tiny stagger so grids appear one after another
    item.style.transitionDelay = (index % 4) * 70 + "ms";
    observer.observe(item);
  });
} else {
  revealItems.forEach(item => item.classList.add("visible"));   // old browsers: just show everything
}

/* ---------- 7. TYPING ANIMATION ---------- */
const typingEl = $("#typing");
// Change these phrases to whatever you like
const phrases = [
  "BCA 1st-Year Student",
  "Python Learner",
  "Aspiring AI & Data Analyst",
  "Future Software Builder"
];
let phraseIndex = 0, charIndex = 0, deleting = false;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function typeLoop() {
  const phrase = phrases[phraseIndex];
  charIndex += deleting ? -1 : 1;
  typingEl.textContent = phrase.slice(0, charIndex);

  let delay = deleting ? 45 : 85;
  if (!deleting && charIndex === phrase.length) { deleting = true; delay = 1500; }          // pause at the end
  else if (deleting && charIndex === 0) { deleting = false; phraseIndex = (phraseIndex + 1) % phrases.length; delay = 400; }
  setTimeout(typeLoop, delay);
}
if (reduceMotion) typingEl.textContent = phrases[0]; else typeLoop();

/* ---------- 8. BACK-TO-TOP BUTTON ---------- */
const toTop = $("#to-top");
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// One scroll listener handles the button and the active nav link
function onScroll() {
  toTop.classList.toggle("show", window.scrollY > 500);
  updateActiveLink();
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", updateActiveLink);
onScroll();

/* ---------- 9. EDITABLE SKILLS ----------
   Each <li class="skill"> in index.html only has a name and a data-level.
   This code adds the level label, progress bar and remove button. */
const skillsGrid = $("#skills-grid");
const editBtn = $("#skills-edit-btn");
const resetBtn = $("#skills-reset-btn");
const levelNames = { 1: "Beginner", 2: "Learning", 3: "Comfortable" };
const defaultSkillsHTML = skillsGrid.innerHTML;   // remember the original so Reset works

// Build the extra parts inside one skill item
function decorateSkill(li) {
  if (li.querySelector(".skill-bar")) return;       // already built
  const level = Number(li.dataset.level) || 1;

  const label = document.createElement("span");
  label.className = "skill-level";
  label.textContent = levelNames[level];

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "skill-remove";
  remove.textContent = "✕";
  remove.setAttribute("aria-label", "Remove " + li.querySelector(".skill-name").textContent);

  const right = document.createElement("span");     // label + remove button sit together on the right
  right.append(label, remove);

  const bar = document.createElement("div");
  bar.className = "skill-bar";
  bar.setAttribute("role", "img");
  bar.setAttribute("aria-label", levelNames[level] + " level");
  bar.appendChild(document.createElement("span"));

  li.append(right, bar);
}
function decorateAllSkills() { $$(".skill", skillsGrid).forEach(decorateSkill); }

// Store only the plain list (names + levels), not the generated parts
function getSkillsData() {
  return $$(".skill-group", skillsGrid).map(group => ({
    group: group.dataset.group,
    skills: $$(".skill", group).map(li => ({ name: li.querySelector(".skill-name").textContent, level: Number(li.dataset.level) }))
  }));
}
function saveSkills() { saveData("skills-v1", JSON.stringify(getSkillsData())); }

function createSkill(name, level) {
  const li = document.createElement("li");
  li.className = "skill";
  li.dataset.level = level;
  const span = document.createElement("span");
  span.className = "skill-name";
  span.textContent = name;                          // textContent keeps typed text safe
  li.appendChild(span);
  decorateSkill(li);
  return li;
}

// Load saved skills (if any)
function loadSavedSkills() {
  const saved = loadData("skills-v1");
  if (!saved) return;
  try {
    const data = JSON.parse(saved);
    data.forEach(entry => {
      const group = $$(".skill-group", skillsGrid).find(g => g.dataset.group === entry.group);
      if (!group) return;
      const list = $(".skill-list", group);
      list.innerHTML = "";
      entry.skills.forEach(s => list.appendChild(createSkill(s.name, s.level)));
    });
  } catch (error) { removeData("skills-v1"); }
}

decorateAllSkills();
loadSavedSkills();

// Bars grow when the skills area is visible
function showSkillBars() { skillsGrid.classList.add("in-view"); }
if ("IntersectionObserver" in window) {
  new IntersectionObserver((entries, obs) => {
    if (entries[0].isIntersecting) { showSkillBars(); obs.disconnect(); }
  }, { threshold: 0.15 }).observe(skillsGrid);
} else { showSkillBars(); }

// Turn edit mode on / off
editBtn.addEventListener("click", () => {
  const editing = skillsGrid.classList.toggle("editing");
  editBtn.setAttribute("aria-pressed", String(editing));
  editBtn.textContent = editing ? "✔ Done editing" : "✎ Edit skills";
  resetBtn.hidden = !editing;
  $$(".skill-add", skillsGrid).forEach(form => { form.hidden = !editing; });
});

// Remove a skill / change its level (click delegation: one listener for all skills)
skillsGrid.addEventListener("click", (event) => {
  if (!skillsGrid.classList.contains("editing")) return;

  const removeBtn = event.target.closest(".skill-remove");
  if (removeBtn) {
    removeBtn.closest(".skill").remove();
    saveSkills();
    return;
  }

  const bar = event.target.closest(".skill-bar");
  if (bar) {                                        // click a bar: Beginner → Learning → Comfortable → Beginner
    const li = bar.closest(".skill");
    const next = (Number(li.dataset.level) % 3) + 1;
    li.dataset.level = next;
    $(".skill-level", li).textContent = levelNames[next];
    bar.setAttribute("aria-label", levelNames[next] + " level");
    saveSkills();
  }
});

// Add a new skill
skillsGrid.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target.closest(".skill-add");
  if (!form) return;
  const input = $("input", form);
  const name = input.value.trim();
  if (!name) { showToast("Type a skill name first."); return; }
  $(".skill-list", form.closest(".skill-group")).appendChild(createSkill(name, 1));
  input.value = "";
  saveSkills();
});

// Reset back to the original list from index.html
resetBtn.addEventListener("click", () => {
  if (!confirm("Reset all skills to the original list?")) return;
  removeData("skills-v1");
  const wasEditing = skillsGrid.classList.contains("editing");
  skillsGrid.innerHTML = defaultSkillsHTML;
  decorateAllSkills();
  $$(".skill-group", skillsGrid).forEach(g => g.classList.add("visible"));   // keep cards visible
  $$(".skill-add", skillsGrid).forEach(form => { form.hidden = !wasEditing; });
  showToast("Skills reset.");
});

/* ---------- 10. ACHIEVEMENT FILTER ---------- */
const filterButtons = $$(".filter-btn");
const achievementCards = $$("#achievement-grid .achievement");

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach(b => b.classList.toggle("active", b === button));
    achievementCards.forEach(card => {
      const show = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("is-hidden", !show);
      if (show) card.classList.add("visible");      // make sure it is not stuck invisible
    });
  });
});

/* ---------- 11. PROJECT CARDS + PLACEHOLDER LINKS ---------- */
// "Details" button shows / hides the extra text on a project card
$$(".details-btn").forEach(button => {
  button.addEventListener("click", () => {
    const details = $(".project-details", button.closest(".project"));
    const open = details.hidden;                    // hidden now → will be opened
    details.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    button.textContent = open ? "Hide" : "Details";
  });
});

// Any link that still points to "#" is a placeholder: explain instead of jumping to the top
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href="#"]');
  if (!link) return;
  event.preventDefault();
  const what = link.dataset.needsLink || "link";
  showToast("This " + what + " is a placeholder. Add your real link in index.html.");
});

// Resume button: the file only exists after you add resume.pdf next to index.html
$("#resume-btn").addEventListener("click", () => {
  showToast("Downloading resume.pdf. If nothing happens, add your resume.pdf next to index.html.");
});

/* ---------- 12. CERTIFICATE PREVIEW MODAL ---------- */
const modal = $("#cert-modal");
const modalImage = $("#modal-image");
let lastFocused = null;

function openModal(button) {
  lastFocused = button;
  $("#modal-title").textContent = button.dataset.title;
  $("#modal-meta").textContent = button.dataset.issuer + " · " + button.dataset.date;

  modalImage.innerHTML = "";
  if (button.dataset.image) {                       // real certificate image
    const img = document.createElement("img");
    img.src = button.dataset.image;
    img.alt = "Certificate: " + button.dataset.title;
    modalImage.appendChild(img);
  } else {                                          // placeholder text
    modalImage.textContent = "Certificate image placeholder. Add your image path in the data-image attribute.";
  }
  modal.hidden = false;
  $("#modal-close").focus();
}
function closeModal() {
  if (modal.hidden) return;
  modal.hidden = true;
  if (lastFocused) lastFocused.focus();
}
$$(".cert-view").forEach(button => button.addEventListener("click", () => openModal(button)));
$("#modal-close").addEventListener("click", closeModal);
modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });   // click outside the box

/* ---------- 13. CONTACT FORM VALIDATION ----------
   There is no server, so we do NOT pretend to send anything.
   When the form is valid we open the visitor's email app with the message filled in. */
const form = $("#contact-form");
const status = $("#form-status");
const MY_EMAIL = "muhamedaslamc1@gmail.com";

function setError(fieldId, message) {
  const input = $("#" + fieldId);
  $("#err-" + fieldId.replace("c-", "")).textContent = message;
  input.closest(".field").classList.toggle("invalid", Boolean(message));
  input.setAttribute("aria-invalid", message ? "true" : "false");
  return !message;
}

function validateForm() {
  const name = $("#c-name").value.trim();
  const email = $("#c-email").value.trim();
  const subject = $("#c-subject").value.trim();
  const message = $("#c-message").value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Run every check (no early exit) so all errors show at once
  const results = [
    setError("c-name", name.length < 2 ? "Please enter your name (at least 2 characters)." : ""),
    setError("c-email", !emailPattern.test(email) ? "Please enter a valid email address." : ""),
    setError("c-subject", subject.length < 3 ? "Please enter a subject (at least 3 characters)." : ""),
    setError("c-message", message.length < 10 ? "Your message should be at least 10 characters." : "")
  ];
  return { ok: results.every(Boolean), name, email, subject, message };
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  status.textContent = "";
  const data = validateForm();
  if (!data.ok) { status.textContent = "Please fix the highlighted fields."; return; }

  const body = data.message + "\n\n— " + data.name + " (" + data.email + ")";
  window.location.href = "mailto:" + MY_EMAIL + "?subject=" + encodeURIComponent(data.subject) + "&body=" + encodeURIComponent(body);
  status.textContent = "Opening your email app. Press send there to deliver the message.";
  form.reset();
});

// Clear an error as soon as the visitor starts fixing it
$$("input, textarea", form).forEach(field => field.addEventListener("input", () => {
  setError(field.id, "");
}));
