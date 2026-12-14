import {
  exactIdentity, normalize, validateId, validateName, validateProductInput, validateQuantity,
} from './validators.js';

export class Product {
  constructor(input) {
    Object.assign(this, validateProductInput(input));
    this.id = crypto.randomUUID();
    this.createdAt = this.updatedAt = new Date().toISOString();
  }
}

function safeSum(first, second) {
  const result = first + second;
  if (!Number.isSafeInteger(result)) {
    throw new Error('La operación supera el límite seguro de unidades.');
  }
  return result;
}

export function inventoryTotals(products) {
  return {
    distinct: products.length,
    units: products.reduce((total, product) => safeSum(total, product.quantity), 0),
  };
}

function isIsoDate(value) {
  return typeof value === 'string' && Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString() === value;
}

export function validateInventory(products, { legacy = false, deleted = false } = {}) {
  if (!Array.isArray(products)) throw new Error('El inventario debe ser una lista.');
  const ids = new Set();
  const identities = new Set();
  for (const product of products) {
    if (!product || typeof product !== 'object') throw new Error('Producto inválido.');
    validateId(product.id);
    const input = validateProductInput(product);
    validateQuantity(product.quantity);
    const validDates = [product.createdAt, product.updatedAt].every(isIsoDate);
    if ((!legacy || Object.hasOwn(product, 'variant')) && product.variant !== input.variant) {
      throw new Error('El inventario contiene una variante inválida.');
    }
    if (deleted && !isIsoDate(product.deletedAt)) throw new Error('Fecha de eliminación inválida.');
    if (typeof product.quantity !== 'number' || product.editionName !== input.editionName ||
        !validDates || ids.has(product.id) || product.updatedAt < product.createdAt) {
      throw new Error('El inventario contiene registros inválidos.');
    }
    const identity = JSON.stringify([
      normalize(input.name), input.category, input.platform,
      normalize(input.variant), input.isSpecialEdition, normalize(input.editionName),
    ]);
    if (!deleted && identities.has(identity) && !(input.isSpecialEdition && !input.editionName)) {
      throw new Error('El inventario contiene identidades duplicadas.');
    }
    identities.add(identity);
    ids.add(product.id);
  }
  if (!deleted) inventoryTotals(products);
  return products;
}

export function findProduct(products, id) {
  validateId(id);
  const product = products.find(item => item.id === id);
  if (!product) throw new Error('El producto ya no está disponible.');
  return product;
}

function updateProduct(products, product, changes) {
  const updatedAt = new Date().toISOString();
  return products.map(item => item.id === product.id
    ? { ...item, ...changes, updatedAt } : item);
}

export function registerProduct(products, input, targetId = null) {
  if (targetId === null) return [...products, new Product(input)];
  const target = findProduct(products, targetId);
  return updateProduct(products, target, {
    quantity: safeSum(target.quantity, validateQuantity(input.quantity)),
  });
}

export function changeQuantity(products, id, value, relative = false) {
  const product = findProduct(products, id);
  const quantity = relative ? Math.max(0, safeSum(product.quantity, value)) : validateQuantity(value);
  return quantity === product.quantity ? products : updateProduct(products, product, { quantity });
}

export function renameProduct(products, id, value) {
  const product = findProduct(products, id);
  const name = validateName(value);
  if (products.some(item => item.id !== id && exactIdentity(item, { ...product, name }))) {
    throw new Error('Ya existe un producto con ese nombre, categoría, plataforma y edición.');
  }
  return name === product.name ? products : updateProduct(products, product, { name });
}

const nameOrder = new Intl.Collator('es', { sensitivity: 'base', numeric: true });

export function visibleProducts(products, query) {
  const term = normalize(query);
  return products.filter(product =>
    [product.name, product.category, product.platform, product.variant, product.editionName,
      product.isSpecialEdition ? 'Edición especial' : null].some(value => normalize(value).includes(term)),
  ).sort((first, second) => nameOrder.compare(first.name, second.name));
}
