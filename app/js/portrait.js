// Ritratto del personaggio: ridotto sul dispositivo e salvato insieme al personaggio.
const MAX_W = 900;
const MAX_H = 1200;

export const isPortrait = (value) => typeof value === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value);

/** Legge un'immagine scelta dall'utente e la restituisce ridotta, in JPEG. */
export async function readPortrait(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, MAX_W / image.naturalWidth, MAX_H / image.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const g = canvas.getContext('2d');
    g.fillStyle = '#f4ead2'; // le trasparenze diventano color pergamena
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.85);
  } catch {
    throw new Error('il file non è un’immagine leggibile');
  } finally {
    URL.revokeObjectURL(url);
  }
}
