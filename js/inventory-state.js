import { TRASH_RETENTION_MS } from './config.js';
import { findProduct, registerProduct, validateInventory } from './products.js';
import { exactIdentity } from './validators.js';

export function emptyInventory() {
  return { version: 2, products: [], trash: [], resetBackup: null };
}

export function validateInventoryState(state) {
  if (state?.version !== 2) throw new Error('Versión de inventario desconocida.');
  validateInventory(state.products);
  validateInventory(state.trash, { deleted: true });
  if (state.resetBackup !== null) {
    validateInventory(state.resetBackup);
    if (state.products.length || !state.resetBackup.length) throw new Error('Respaldo de reinicio inválido.');
  }
  const activeIds = new Set((state.resetBackup ?? state.products).map(product => product.id));
  if (state.trash.some(product => activeIds.has(product.id))) {
    throw new Error('El inventario y la papelera comparten identificadores.');
  }
  return state;
}

export function replaceProducts(state, products) {
  return state.products === products ? state : { ...state, products, resetBackup: null };
}

export function trashProduct(state, id, now = Date.now()) {
  const product = findProduct(state.products, id);
  return {
    ...replaceProducts(state, state.products.filter(item => item.id !== id)),
    trash: [{ ...product, deletedAt: new Date(now).toISOString() }, ...state.trash],
  };
}

export function restoreCandidates(state, id) {
  const deleted = findProduct(state.trash, id);
  return state.products.filter(product => exactIdentity(product, deleted));
}

export function restoreProduct(state, id, targetId = null) {
  const { deletedAt, ...product } = findProduct(state.trash, id);
  const candidates = restoreCandidates(state, id);
  const needsConfirmation = targetId === null
    ? candidates.length > 0 : !candidates.some(candidate => candidate.id === targetId);
  if (needsConfirmation) {
    throw new Error('Confirma el registro en el que quieres acumular las unidades.');
  }
  const products = targetId === null
    ? [...state.products, product]
    : registerProduct(state.products, product, targetId);
  return {
    ...replaceProducts(state, products),
    trash: state.trash.filter(item => item.id !== id),
  };
}

export function discardProduct(state, id) {
  findProduct(state.trash, id);
  return { ...state, trash: state.trash.filter(item => item.id !== id) };
}

export function expireTrash(state, now = Date.now()) {
  const trash = state.trash.filter(item => Date.parse(item.deletedAt) > now - TRASH_RETENTION_MS);
  return trash.length === state.trash.length ? state : { ...state, trash };
}

export function resetInventory(state) {
  return state.products.length ? { ...state, products: [], resetBackup: state.products } : state;
}

export function undoReset(state) {
  if (!state.resetBackup) throw new Error('El respaldo del reinicio ya no está disponible.');
  return replaceProducts(state, state.resetBackup);
}
