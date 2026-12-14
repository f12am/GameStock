import {
  CATEGORIES, PLATFORMS, DEFAULT_QUANTITY, variantOptions, PRODUCT_ALIASES,
  COMMERCIAL_TERMS, TYPO_MIN_LENGTH, TYPO_TWO_EDIT_MIN_LENGTH,
} from './config.js';

export function normalize(value) {
  return (value ?? '').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('es');
}

export function validateName(value) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error('Ingresa el nombre del producto.');
  }
  return value.trim();
}

export function validateQuantity(value) {
  const quantity = typeof value === 'string' && /^\d+$/.test(value.trim())
    ? Number(value) : value;
  if (!Number.isSafeInteger(quantity) || quantity < 0) {
    throw new Error('Ingresa una cantidad entera entre 0 y 9 007 199 254 740 991.');
  }
  return quantity;
}

export function validateId(id) {
  if (typeof id !== 'string' || !/^[\w-]{1,128}$/.test(id)) {
    throw new Error('Identificador de producto inválido.');
  }
}

export function validateProductInput(input) {
  const name = validateName(input.name);
  if (!CATEGORIES.includes(input.category) || !PLATFORMS.includes(input.platform)) {
    throw new Error('Selecciona una categoría y una plataforma válidas.');
  }
  if (typeof input.isSpecialEdition !== 'boolean' ||
      (input.editionName != null && typeof input.editionName !== 'string')) {
    throw new Error('La edición del producto es inválida.');
  }
  if (input.variant != null && typeof input.variant !== 'string') {
    throw new Error('La variante comercial es inválida.');
  }
  const variant = input.variant?.trim() || null;
  if (input.variantMode === 'preset' && !variantOptions(input.category, input.platform).includes(variant)) {
    throw new Error('Selecciona una variante compatible con la categoría y plataforma.');
  }
  if (input.variantMode === 'custom' && !variant) {
    throw new Error('Escribe el nombre de la variante personalizada.');
  }
  return {
    name,
    variant,
    category: input.category,
    platform: input.platform,
    isSpecialEdition: input.isSpecialEdition,
    editionName: input.isSpecialEdition ? input.editionName?.trim() || null : null,
    quantity: validateQuantity(input.quantity ?? DEFAULT_QUANTITY),
  };
}

export function sameClassification(first, second) {
  return first.category === second.category && first.platform === second.platform &&
    first.isSpecialEdition === second.isSpecialEdition;
}

export function exactIdentity(first, second) {
  return sameClassification(first, second) && normalize(first.variant) === normalize(second.variant) &&
    normalize(first.name) === normalize(second.name) &&
    normalize(first.editionName) === normalize(second.editionName);
}

const romanNumber = /^(?=[ivxlcdm]+$)m{0,4}(?:cm|cd|d?c{0,3})(?:xc|xl|l?x{0,3})(?:ix|iv|v?i{0,3})$/u;
const commercialTerms = new Set(COMMERCIAL_TERMS);
const romanValues = { i: 1, v: 5, x: 10, l: 50, c: 100, d: 500, m: 1000 };
const sequenceMarkers = new Set([
  'parte', 'part', 'capítulo', 'chapter', 'episodio', 'episode',
  'volumen', 'volume', 'vol', 'edición', 'edition',
]);

function words(value) {
  return normalize(value).match(/[\p{L}]+|[\p{N}]+/gu) ?? [];
}

function abbreviationOf(short, full) {
  const fullWords = words(full);
  const initials = fullWords.map(word =>
    /^\p{N}+$/u.test(word) || romanNumber.test(word) ? word : [...word][0],
  ).join('');
  return fullWords.length > 1 && words(short).join('') === initials;
}

function byInitials(first, second) {
  return abbreviationOf(first, second) || abbreviationOf(second, first);
}

function aliasText(value) {
  return PRODUCT_ALIASES.reduce((name, [pattern, replacement]) =>
    name.replace(pattern, replacement), normalize(value));
}

function romanToDecimal(roman) {
  return [...roman].reduce((total, symbol, index) => {
    const value = romanValues[symbol];
    return total + (value < romanValues[roman[index + 1]] ? -value : value);
  }, 0);
}

function numericText(value, counterpart, isEdition) {
  const normalized = normalize(value);
  const numbers = new Set(words(counterpart).filter(word => /^\d+$/u.test(word)).map(Number));
  if (!numbers.size) return normalized;

  // Examina tokens completos para que IV en un código, como ABCIV o IV2, siga siendo texto.
  let previousToken = '';
  let titleWords = 0;
  return normalized.replace(/[\p{L}\p{N}]+/gu, (token, offset) => {
    const previous = previousToken;
    previousToken = token;
    if (/\p{L}{2}/u.test(token) && !romanNumber.test(token)) titleWords += 1;
    if (!romanNumber.test(token)) return token;

    const decimal = romanToDecimal(token);
    const hasMarker = sequenceMarkers.has(previous);
    const hasTitle = /\p{L}/u.test(previous);
    const finalTitleNumber = titleWords >= 2 && !/[\p{L}\p{N}]/u.test(normalized.slice(offset + token.length));
    const ambiguous = (token === 'i' && !finalTitleNumber) || token === 'x' || decimal >= 50;
    if (!numbers.has(decimal) || (!hasTitle && !isEdition) || (ambiguous && !hasMarker)) {
      return token;
    }
    return String(decimal);
  });
}

function byNumericEquivalence(first, second, isEdition) {
  const left = numericText(first, second, isEdition);
  const right = numericText(second, first, isEdition);
  if (left === normalize(first) && right === normalize(second)) return false;
  const leftAlias = aliasText(left);
  const rightAlias = aliasText(right);
  return words(leftAlias).join(' ') === words(rightAlias).join(' ') ||
    byInitials(leftAlias, rightAlias);
}

export function nameContainsVariant(name, variant) {
  const fragment = words(variant).join(' ');
  return Boolean(fragment) && ` ${words(name).join(' ')} `.includes(` ${fragment} `);
}

function variantNames(first, second) {
  const firstVariant = normalize(first.variant);
  const secondVariant = normalize(second.variant);
  if (firstVariant && secondVariant && firstVariant !== secondVariant) return null;
  const variant = firstVariant || secondVariant;
  if (!variant) return [first.name, second.name];
  if ((!firstVariant && !nameContainsVariant(first.name, variant)) ||
      (!secondVariant && !nameContainsVariant(second.name, variant))) return null;

  const suffix = words(variant).join(' ');
  function base(name) {
    const normalized = words(name).join(' ');
    return suffix && normalized.endsWith(` ${suffix}`)
      ? normalized.slice(0, -suffix.length - 1) : name;
  }
  return [base(first.name), base(second.name)];
}

function commercialSignature(value) {
  return words(value).filter(word => commercialTerms.has(word) ||
    /^\p{N}+$/u.test(word) || romanNumber.test(word)).join('|');
}

function editDistance(first, second) {
  let row = Array.from({ length: second.length + 1 }, (_, index) => index);
  for (let left = 0; left < first.length; left += 1) {
    const next = [left + 1];
    for (let right = 0; right < second.length; right += 1) {
      next.push(Math.min(next[right] + 1, row[right + 1] + 1,
        row[right] + Number(first[left] !== second[right])));
    }
    row = next;
  }
  return row[second.length];
}

function possibleTypo(first, second) {
  if (commercialSignature(first) !== commercialSignature(second)) return false;
  const leftWords = words(first);
  const rightWords = words(second);
  const left = [...leftWords.join('')];
  const right = [...rightWords.join('')];
  const length = Math.min(left.length, right.length);
  if (length < TYPO_MIN_LENGTH) return false;
  if (left.join('') === right.join('')) return normalize(first) !== normalize(second);
  if (leftWords.length !== rightWords.length) return false;

  const differences = leftWords.map((word, index) => [word, rightWords[index]])
    .filter(([a, b]) => a !== b);
  if (differences.length !== 1 || differences[0].some(word => word.length < 5)) return false;
  const [a, b] = differences[0];
  const limit = length >= TYPO_TWO_EDIT_MIN_LENGTH && Math.min(a.length, b.length) >= 8 ? 2 : 1;
  return Math.abs(a.length - b.length) <= limit && editDistance([...a], [...b]) <= limit;
}

function productValidationHandler(context, next) {
  context.input = validateProductInput(context.input);
  // La validación de los datos guardados sigue aceptando las variantes históricas.
  if (context.input.category !== 'Consola' && context.input.variant !== null) {
    throw new Error('Escribe la variante en el nombre del producto.');
  }
  return next();
}

function suggest(context, product, reason) {
  if (!context.reasons.has(product.id)) context.reasons.set(product.id, reason);
}

function exactMatchHandler(context, next) {
  const { products, input } = context;
  const exact = products.filter(product => exactIdentity(product, input));
  if (exact.length && (!input.isSpecialEdition || input.editionName)) {
    return { type: 'merge', id: exact[0].id };
  }
  exact.forEach(product => suggest(context, product, 'Edición especial sin identificar'));
  for (const product of products) {
    if (!sameClassification(product, input)) continue;
    const names = variantNames(product, input);
    if (!names || normalize(names[0]) !== normalize(names[1])) continue;
    const firstEdition = normalize(product.editionName);
    const secondEdition = normalize(input.editionName);
    if (input.isSpecialEdition && (!firstEdition || !secondEdition)) {
      suggest(context, product, 'Edición especial sin identificar');
    } else if (firstEdition === secondEdition) {
      suggest(context, product, 'Variante potencialmente equivalente');
    }
  }
  return next();
}

function collectMatches(context, compare, reason) {
  const { products, input } = context;
  for (const product of products) {
    if (context.reasons.has(product.id) || !sameClassification(product, input)) continue;
    const names = variantNames(product, input);
    if (!names) continue;
    const editions = [normalize(product.editionName), normalize(input.editionName)];
    if (!compare(...names)) continue;
    if (input.isSpecialEdition && editions.includes('')) {
      suggest(context, product, 'Edición especial sin identificar');
    } else if (compare(...editions, true)) {
      suggest(context, product, reason);
    }
  }
}

function initialsMatchHandler(context, next) {
  collectMatches(context, (first, second) =>
    normalize(first) === normalize(second) || byInitials(first, second), 'Coincidencia por iniciales');
  return next();
}

function aliasMatchHandler(context, next) {
  collectMatches(context, (first, second) =>
    aliasText(first) === aliasText(second) || byInitials(aliasText(first), aliasText(second)),
  'Abreviatura conocida');
  return next();
}

function numericMatchHandler(context, next) {
  collectMatches(context, (first, second, isEdition = false) => {
    const left = aliasText(first);
    const right = aliasText(second);
    return left === right || byInitials(left, right) || byNumericEquivalence(first, second, isEdition);
  }, 'Equivalencia numérica');
  return next();
}

function similarityMatchHandler(context, next) {
  collectMatches(context, (first, second) =>
    aliasText(first) === aliasText(second) || byInitials(first, second) ||
    possibleTypo(aliasText(first), aliasText(second)), 'Posible error tipográfico');
  return next();
}

function newProductHandler({ products, reasons }) {
  if (!reasons.size) return { type: 'create' };
  return {
    type: 'choice',
    candidates: products.filter(product => reasons.has(product.id)),
    reasons,
    unidentifiedEdition: [...reasons.values()].includes('Edición especial sin identificar'),
  };
}

const registrationHandlers = [
  productValidationHandler, exactMatchHandler, initialsMatchHandler,
  aliasMatchHandler, numericMatchHandler, similarityMatchHandler, newProductHandler,
];

export function checkRegistration(products, input) {
  const context = { products, input, reasons: new Map() };
  function run(index) {
    return registrationHandlers[index](context, () => run(index + 1));
  }
  return { ...run(0), input: context.input };
}
