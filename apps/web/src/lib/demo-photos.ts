/**
 * Fotografías de demostración.
 *
 * Son imágenes de Unsplash con licencia libre, usadas solo por el seed local.
 * La misma función construye la URL que consume la semilla y la que autoriza
 * `verifiedPhoto`, para que ambas no se desincronicen.
 */
const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;

export const DEMO_PROPERTY_PHOTOS = {
  apartmentMalecon: [
    unsplash("1502672260266-1c1ef2d93688"),
    unsplash("1522708323590-d24dbb6b0267"),
    unsplash("1560448204-e02f11c3d0e2"),
  ],
  familyHouse: [
    unsplash("1512917774080-9991f1c4c750"),
    unsplash("1600585154340-be6161a56a0c"),
    unsplash("1600607687939-ce8a6c25118c"),
  ],
  commercial: [
    unsplash("1441986300917-64674bd600d8"),
    unsplash("1497366754035-f200968a6e72"),
  ],
  studio: [
    unsplash("1505693416388-ac5ce068fe85"),
    unsplash("1586023492125-27b2c045efd7"),
  ],
  room: [
    unsplash("1600566753190-17f0baa2a6c3"),
    unsplash("1493809842364-78817add7ffb"),
  ],
  apartmentYesquita: [
    unsplash("1484154218962-a197022b5858"),
    unsplash("1560448204-e02f11c3d0e2"),
  ],
} as const;

export const DEMO_PHOTO_URLS = Object.values(DEMO_PROPERTY_PHOTOS).flat();
