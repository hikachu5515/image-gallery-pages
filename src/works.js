import { setPhotoSource } from "./photo-sources.js";

const worksList = document.getElementById("works-list");
const worksEmpty = document.getElementById("works-empty");
const worksMeta = document.getElementById("works-meta");
const worksMetaTitle = document.getElementById("works-meta-title");
const projectTemplate = document.getElementById("project-template");
const phaseTemplate = document.getElementById("phase-template");
const photoTemplate = document.getElementById("photo-template");
const initialPhotoCount = 6;
const photoBatchSize = 12;
const viewer = document.getElementById("photo-viewer");
const viewerImage = viewer.querySelector(".viewer-image");
const viewerCount = viewer.querySelector(".viewer-count");
const viewerThumbnails = viewer.querySelector(".viewer-thumbnails");
const viewerPrevious = viewer.querySelector(".viewer-prev");
const viewerNext = viewer.querySelector(".viewer-next");
const viewerError = viewer.querySelector(".viewer-error");
let activeGallery = null;
let activeIndex = 0;
let returnFocus = null;

function showPhoto(index) {
  if (!activeGallery || index < 0 || index >= activeGallery.phase.images.length) return;
  activeIndex = index;
  const { project, phase } = activeGallery;
  const image = phase.images[index];
  viewerError.hidden = true;
  viewerImage.src = image.path;
  viewerImage.alt = `${project.title} ${phase.label} 写真 ${index + 1}`;
  viewerCount.textContent = `${phase.label} — ${index + 1} / ${phase.images.length} 枚`;
  viewer.querySelector(".viewer-original").href = image.path;
  viewerPrevious.disabled = index === 0;
  viewerNext.disabled = index === phase.images.length - 1;
  for (const [i, thumbnail] of [...viewerThumbnails.children].entries()) {
    thumbnail.setAttribute("aria-current", String(i === index));
  }
  const thumbnail = viewerThumbnails.children[index];
  // Scroll only the thumbnail rail, without moving the page or its dialog.
  viewerThumbnails.scrollLeft = thumbnail.offsetLeft - viewerThumbnails.offsetLeft
    - (viewerThumbnails.clientWidth - thumbnail.clientWidth) / 2;
}

function openViewer(project, phase, index, trigger) {
  activeGallery = { project, phase };
  returnFocus = trigger;
  document.getElementById("viewer-title").textContent = `${project.title} / ${phase.label}`;
  const fragment = document.createDocumentFragment();
  phase.images.forEach((image, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "viewer-thumbnail";
    button.setAttribute("aria-label", `${phase.label} 写真 ${i + 1} を表示`);
    const img = document.createElement("img");
    setPhotoSource(img, image, "88px");
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    button.append(img);
    button.addEventListener("click", () => showPhoto(i));
    fragment.append(button);
  });
  viewerThumbnails.replaceChildren(fragment);
  document.body.classList.add("viewer-open");
  viewer.showModal();
  showPhoto(index);
}

viewer.querySelector(".viewer-close").addEventListener("click", () => viewer.close());
viewerPrevious.addEventListener("click", () => showPhoto(activeIndex - 1));
viewerNext.addEventListener("click", () => showPhoto(activeIndex + 1));
viewerImage.addEventListener("error", () => { viewerError.hidden = false; });
viewerImage.addEventListener("load", () => { viewerError.hidden = true; });
viewer.addEventListener("close", () => {
  document.body.classList.remove("viewer-open");
  activeGallery = null;
  viewerImage.removeAttribute("src");
  viewerThumbnails.replaceChildren();
  returnFocus?.focus({ preventScroll: true });
});
viewer.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showPhoto(activeIndex + (event.key === "ArrowRight" ? 1 : -1));
  }
});
let touchStart = null;
viewerImage.addEventListener("touchstart", (event) => {
  touchStart = event.touches.length === 1
    ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
}, { passive: true });
viewerImage.addEventListener("touchend", (event) => {
  if (!touchStart || event.touches.length) { touchStart = null; return; }
  const dx = event.changedTouches[0].clientX - touchStart.x;
  const dy = event.changedTouches[0].clientY - touchStart.y;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    showPhoto(activeIndex + (dx < 0 ? 1 : -1));
  }
  touchStart = null;
}, { passive: true });
viewerImage.addEventListener("touchcancel", () => { touchStart = null; });

function createPhase(project, phase, id) {
  const panel = phaseTemplate.content.firstElementChild.cloneNode(true);
  panel.id = id;
  panel.setAttribute("aria-labelledby", `${id}-tab`);
  const grid = panel.querySelector(".phase-images");
  grid.id = `${id}-images`;
  grid.dataset.count = String(phase.images.length);
  const toggle = panel.querySelector(".gallery-toggle");
  const status = panel.querySelector(".gallery-status");
  let visibleCount = Math.min(initialPhotoCount, phase.images.length);

  function renderPhotos() {
    const fragment = document.createDocumentFragment();
    phase.images.slice(0, visibleCount).forEach((image, index) => {
      const photo = photoTemplate.content.firstElementChild.cloneNode(true);
      const link = photo.querySelector("a");
      const img = photo.querySelector("img");
      link.href = image.path;
      link.setAttribute("aria-label", `${project.title} ${phase.label} 写真 ${index + 1} を拡大`);
      const sizes = phase.images.length === 1
        ? "(max-width: 640px) calc(100vw - 40px), (max-width: 1000px) calc(100vw - 48px), (max-width: 1296px) calc(100vw - 96px), 1200px"
        : phase.images.length === 2
          ? "(max-width: 640px) calc(100vw - 40px), (max-width: 1000px) calc((100vw - 64px) / 2), (max-width: 1296px) calc((100vw - 112px) / 2), 592px"
          : "(max-width: 640px) calc((100vw - 50px) / 2), (max-width: 1000px) calc((100vw - 80px) / 3), (max-width: 1296px) calc((100vw - 128px) / 3), 390px";
      setPhotoSource(img, image, sizes);
      img.alt = `${project.title} ${phase.label} 写真 ${index + 1}`;
      link.addEventListener("click", (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        openViewer(project, phase, index, link);
      });
      fragment.append(photo);
    });
    grid.replaceChildren(fragment);
    status.textContent = phase.images.length
      ? `${visibleCount} / ${phase.images.length} 枚を表示 · 写真を選んで拡大`
      : "この工程の写真は準備中です。";
    toggle.hidden = phase.images.length <= initialPhotoCount;
    toggle.setAttribute("aria-controls", grid.id);
    toggle.setAttribute("aria-expanded", String(visibleCount > initialPhotoCount));
    toggle.textContent = visibleCount < phase.images.length
      ? `さらに ${Math.min(photoBatchSize, phase.images.length - visibleCount)} 枚を見る（全 ${phase.images.length} 枚） ↓`
      : "最初の6枚に戻す ↑";
  }
  toggle.addEventListener("click", () => {
    const collapsing = visibleCount === phase.images.length;
    visibleCount = collapsing ? initialPhotoCount : Math.min(visibleCount + photoBatchSize, phase.images.length);
    renderPhotos();
    if (collapsing) panel.scrollIntoView({ block: "start" });
  });
  renderPhotos();
  return panel;
}

function renderProjects(projects) {
  worksList.replaceChildren();
  worksEmpty.hidden = projects.length > 0;
  if (!projects.length) {
    worksMeta.textContent = "0 件";
    worksEmpty.textContent = "施工事例は準備中です。";
    return;
  }
  const total = projects.reduce((sum, project) => sum + project.phases.reduce((n, phase) => n + phase.images.length, 0), 0);
  worksMeta.textContent = `${projects.length} 件 / ${total} 枚`;
  for (const [projectIndex, project] of projects.entries()) {
    const node = projectTemplate.content.firstElementChild.cloneNode(true);
    node.id = project.slug;
    node.querySelector(".project-label").textContent = project.code;
    node.querySelector(".project-title").textContent = project.title;
    node.querySelector(".project-summary").textContent = project.summary;
    for (const text of [project.location, project.tags.join(" / ")]) {
      const p = document.createElement("p");
      p.textContent = text;
      node.querySelector(".project-meta").append(p);
    }
    const tabs = node.querySelector(".phase-tabs");
    const panels = node.querySelector(".phase-panels");
    tabs.setAttribute("aria-label", `${project.title} の施工前後`);
    const phases = [...project.phases].sort((a, b) => Number(b.key === "after") - Number(a.key === "after"));
    const initial = Math.max(0, phases.findIndex((phase) => phase.images.length > 0));
    function selectPhase(index, focus = false) {
      [...tabs.children].forEach((tab, i) => {
        tab.setAttribute("aria-selected", String(i === index));
        tab.tabIndex = i === index ? 0 : -1;
        panels.children[i].hidden = i !== index;
      });
      if (focus) tabs.children[index].focus();
    }
    phases.forEach((phase, index) => {
      const id = `project-${projectIndex}-phase-${index}`;
      const tab = document.createElement("button");
      tab.className = "phase-tab";
      tab.type = "button";
      tab.id = `${id}-tab`;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", id);
      tab.textContent = `${phase.key === "after" ? "After / 施工後" : "Before / 施工前"}　${phase.images.length}枚`;
      tab.addEventListener("click", () => selectPhase(index));
      tab.addEventListener("keydown", (event) => {
        let next;
        if (event.key === "ArrowRight") next = (index + 1) % phases.length;
        if (event.key === "ArrowLeft") next = (index - 1 + phases.length) % phases.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = phases.length - 1;
        if (next !== undefined) { event.preventDefault(); selectPhase(next, true); }
      });
      tabs.append(tab);
      panels.append(createPhase(project, phase, id));
    });
    selectPhase(initial);
    worksList.append(node);
  }
  if (location.hash) {
    try { document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); } catch { /* Ignore invalid fragments. */ }
  }
}

async function main() {
  try {
    const response = await fetch("./manifest.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Unable to load works");
    const manifest = await response.json();
    renderProjects(manifest.projects ?? []);
  } catch {
    worksMetaTitle.textContent = "施工事例一覧";
    worksMeta.textContent = "";
    worksList.replaceChildren();
    worksEmpty.hidden = false;
    worksEmpty.textContent = "施工事例を読み込めませんでした。時間をおいて、ページを再読み込みしてください。";
  }
}
main();
