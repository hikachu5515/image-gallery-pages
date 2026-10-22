import { setPhotoSource } from "./photo-sources.js";

const container = document.getElementById("selected-works");
const status = document.getElementById("selected-works-status");

async function main() {
  try {
    const response = await fetch("./manifest.json");
    if (!response.ok) throw new Error("Unable to load works");
    const { projects = [] } = await response.json();
    for (const project of projects.filter((item) => item.imageCount > 0).slice(0, 2)) {
      const phase = project.phases.find((item) => item.key === "after" && item.images.length)
        ?? project.phases.find((item) => item.images.length);
      const link = document.createElement("a");
      link.className = "selected-work";
      link.href = `./works.html#${encodeURIComponent(project.slug)}`;
      const image = document.createElement("img");
      setPhotoSource(image, phase.images[0], "(max-width: 640px) calc(100vw - 40px), (max-width: 1000px) calc((100vw - 80px) / 2), (max-width: 1296px) calc((100vw - 128px) / 2), 584px");
      image.alt = `${project.title} ${phase.label}`;
      image.loading = "lazy";
      const code = document.createElement("p");
      code.className = "section-label";
      code.textContent = project.code;
      const title = document.createElement("h3");
      title.textContent = `${project.title} ↗`;
      const meta = document.createElement("p");
      meta.textContent = `${project.location} / ${project.imageCount} photos`;
      link.append(image, code, title, meta);
      container.append(link);
    }
    status.hidden = container.childElementCount > 0;
    status.textContent = "施工事例は準備中です。";
  } catch {
    status.textContent = "施工事例を読み込めませんでした。施工事例ページからご確認ください。";
  }
}

main();
