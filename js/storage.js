import { DEFAULT_THEME, STORAGE_KEYS } from './config.js';
import { validateInventory } from './products.js';
import { emptyInventory, validateInventoryState } from './inventory-state.js';

function validateTheme(value) {
  if (value?.theme !== 'dark' && value?.theme !== 'light') {
    throw new Error('La preferencia de tema es inválida.');
  }
  return value;
}

export class StorageConflict extends Error {
  constructor() {
    super('Los datos cambiaron en otra pestaña. Revisa el estado actualizado e inténtalo de nuevo.');
  }
}

function readRaw(key) {
  try {
    return globalThis.localStorage.getItem(key);
  } catch {
    throw new Error('El navegador bloqueó el acceso al almacenamiento local.');
  }
}

function withLock(key, operation) {
  return globalThis.navigator?.locks ? navigator.locks.request(key, operation) : operation();
}

function writeRaw(key, expectedRaw, raw) {
  if (readRaw(key) !== expectedRaw) throw new StorageConflict();
  try {
    globalThis.localStorage.setItem(key, raw);
  } catch (error) {
    throw new Error(error.name === 'QuotaExceededError'
      ? 'El almacenamiento local está lleno.'
      : 'El navegador bloqueó la escritura en el almacenamiento local.');
  }
}

function repository(key, initialValue, validate) {
  return {
    key,
    load() {
      const raw = readRaw(key);
      try {
        return { raw, value: raw === null ? initialValue() : validate(JSON.parse(raw)) };
      } catch {
        throw new Error('Los datos guardados son inválidos. Se conservaron para evitar sobrescribirlos.');
      }
    },
    async save(expectedRaw, value) {
      validate(value);
      const raw = JSON.stringify(value);
      await withLock(key, () => writeRaw(key, expectedRaw, raw));
      return { raw, value };
    },
  };
}

export const inventoryRepository = repository(STORAGE_KEYS.inventory, emptyInventory, validateInventoryState);
export const preferencesRepository = repository(
  STORAGE_KEYS.preferences, () => ({ theme: DEFAULT_THEME }), validateTheme,
);

export async function migrateInventory() {
  const { inventory, legacyInventory } = STORAGE_KEYS;
  try {
    await withLock(inventory, () => {
      if (readRaw(inventory) !== null) return;
      const legacyRaw = readRaw(legacyInventory);
      if (legacyRaw === null) return;
      const legacy = validateInventory(JSON.parse(legacyRaw), { legacy: true });
      const state = validateInventoryState({
        ...emptyInventory(),
        products: legacy.map(product => ({ ...product, variant: product.variant ?? null })),
      });
      const raw = JSON.stringify(state);
      writeRaw(inventory, null, raw);
      if (inventoryRepository.load().raw !== raw) throw new StorageConflict();
      if (readRaw(legacyInventory) === legacyRaw) globalThis.localStorage.removeItem(legacyInventory);
    });
  } catch (error) {
    if (error instanceof StorageConflict && readRaw(inventory) !== null) return;
    throw new Error(`No se pudo migrar el inventario anterior. ${error.message}`);
  }
}
