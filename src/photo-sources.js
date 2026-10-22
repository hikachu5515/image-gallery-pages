// Share responsive sources between home, galleries, and the thumbnail rail.
export function setPhotoSource(element, image, sizes) {
  const previews = image.previews ?? [];
  element.src = (previews.find((preview) => preview.width >= 800) ?? previews.at(-1))?.path ?? image.path;
  if (previews.length) {
    element.srcset = previews.map((preview) => `${preview.path} ${preview.width}w`).join(", ");
    element.sizes = sizes;
  }
  if (image.width && image.height) {
    element.width = image.width;
    element.height = image.height;
  }
}
