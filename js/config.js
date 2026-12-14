export const CATEGORIES = Object.freeze([
  'Videojuego', 'Consola', 'Mando', 'Accesorio', 'Otro',
]);

export const PLATFORMS = Object.freeze([
  'PS3', 'PS4', 'PS5', 'Nintendo Switch', 'Nintendo Switch 2', 'Xbox One',
  'Xbox Series', 'PC', 'Multiplataforma', 'Otra', 'No aplica',
]);

export const DEFAULT_QUANTITY = 1;
export const DEFAULT_THEME = 'dark';

export const STORAGE_KEYS = Object.freeze({
  inventory: 'gamestock.inventory.v2',
  legacyInventory: 'gamestock.inventory.v1',
  preferences: 'gamestock.preferences.v1',
});

export const CONSOLE_VARIANTS = Object.freeze({
  PS3: ['Fat', 'Slim', 'Super Slim'],
  PS4: ['Fat', 'Slim', 'Pro'],
  PS5: ['Fat', 'Slim', 'Pro'],
  'Nintendo Switch': ['Estándar', 'Lite', 'OLED'],
  'Xbox One': ['Estándar', 'S', 'X'],
  'Xbox Series': ['S', 'X'],
});

export const CUSTOM_VARIANT = '__custom__';
export const TRASH_RETENTION_MS = 7 * 24 * 60 * 60 * 1000;

export function variantOptions(category, platform) {
  return category === 'Consola' && Object.hasOwn(CONSOLE_VARIANTS, platform)
    ? CONSOLE_VARIANTS[platform] : [];
}

export const PRODUCT_ALIASES = Object.freeze([
  [/\b(?:ps\s*3|playstation\s*3)\b/gu, 'playstation 3'],
  [/\b(?:ps\s*4|playstation\s*4)\b/gu, 'playstation 4'],
  [/\b(?:ps\s*5|playstation\s*5)\b/gu, 'playstation 5'],
  [/\b(?:goty|game of the year)\b/gu, 'game of the year'],
]);

export const COMMERCIAL_TERMS = Object.freeze([
  'fat', 'slim', 'super', 'pro', 'estándar', 'standard', 'lite', 'oled',
  'digital', 'disc', 'disk', 'disco', 'black', 'white', 'blue', 'red', 'pink', 'purple',
  'green', 'yellow', 'gray', 'grey', 'silver', 'gold', 'negro', 'blanco', 'azul',
  'rojo', 'rosa', 'morado', 'verde', 'amarillo', 'gris', 's', 'x', 'gb', 'tb', 'mb',
  'goty', 'deluxe', 'ultimate', 'collector', 'collectors',
]);

export const TYPO_MIN_LENGTH = 8;
export const TYPO_TWO_EDIT_MIN_LENGTH = 16;
