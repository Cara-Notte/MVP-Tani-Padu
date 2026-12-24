const maxFileSize = 10 * 1024 * 1024;
const maxEdge = 900;

/** Shrinks a photo so it fits in the browser's limited local storage. */
export async function readProductPhoto(file) {
  if (!file.type.startsWith("image/"))
    throw new Error("Berkas ini bukan gambar. Pilih foto JPG, PNG, atau WebP.");
  if (file.size > maxFileSize) throw new Error("Foto lebih dari 10 MB. Pilih foto yang lebih kecil.");

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Foto tidak bisa dibaca. Coba foto lain.");
  }

  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.8);
}
