import { CATEGORIES, CUSTOM_VARIANT, DEFAULT_QUANTITY, PLATFORMS, variantOptions } from './config.js';
import { nameContainsVariant } from './validators.js';
import { inventoryTotals, visibleProducts } from './products.js';

export const elements = Object.fromEntries([
  'theme', 'save-status', 'open-registration', 'distinct', 'units', 'search', 'empty',
  'open-trash', 'close-trash', 'trash', 'trash-count', 'trash-error', 'trash-empty',
  'trash-list', 'empty-trash', 'undo-reset', 'reset-recovery', 'variant-choice-field', 'variant-field',
  'products', 'reset', 'registration', 'register-form', 'edition-field', 'decision',
  'decision-form', 'decision-title', 'decision-message', 'rename-field', 'candidates',
  'candidate-list', 'create-separate', 'decision-confirm', 'notice', 'product-template',
].map(id => [id, document.getElementById(id)]));

const number = new Intl.NumberFormat('es-PE');
const cards = new Map();
let noticeTimeout;

export function showNotice(message) {
  elements.notice.textContent = message;
  clearTimeout(noticeTimeout);
  noticeTimeout = setTimeout(() => { elements.notice.textContent = ''; }, 4500);
}

export function showSaveStatus(message, state = 'ready') {
  elements['save-status'].textContent = message;
  elements['save-status'].dataset.state = state;
}

export function showFormError(form, message = '') {
  form.querySelector('[data-error]').textContent = message;
}

export function showTheme(theme) {
  document.documentElement.dataset.theme = theme;
  elements.theme.textContent = theme === 'dark' ? 'Modo claro' : 'Modo oscuro';
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#101318' : '#F5F6F8';
}

function productDetails(product) {
  const edition = product.isSpecialEdition
    ? product.editionName ? ` · Edición especial: ${product.editionName}` : ' · Edición especial sin nombre'
    : '';
  return `${classification(product)}${edition}`;
}

function classification(product) {
  const variant = product.variant && !nameContainsVariant(product.name, product.variant)
    ? ` · ${product.variant}` : '';
  return `${product.category} · ${product.platform}${variant}`;
}

function updateCard(product, writable) {
  if (!cards.has(product.id)) {
    const node = elements['product-template'].content.firstElementChild.cloneNode(true);
    node.dataset.id = product.id;
    cards.set(product.id, {
      node,
      name: node.querySelector('h3'),
      classification: node.querySelector('.classification'),
      edition: node.querySelector('.edition'),
      menu: node.querySelector('summary'),
      quantity: node.querySelector('.quantity'),
      minus: node.querySelector('[data-action="decrement"]'),
      plus: node.querySelector('[data-action="increment"]'),
      actions: node.querySelectorAll('.options-panel button'),
    });
  }
  const card = cards.get(product.id);
  if (card.product !== product) {
    const previous = card.product;
    if (!previous || previous.name !== product.name) {
      card.name.textContent = product.name;
      card.menu.setAttribute('aria-label', `Opciones de ${product.name}`);
      card.quantity.setAttribute('aria-label', `Cantidad de ${product.name}`);
      card.minus.setAttribute('aria-label', `Restar una unidad a ${product.name}`);
      card.plus.setAttribute('aria-label', `Sumar una unidad a ${product.name}`);
    }
    if (!previous || previous.name !== product.name || previous.variant !== product.variant) {
      card.classification.textContent = classification(product);
    }
    if (!previous || previous.editionName !== product.editionName ||
        previous.isSpecialEdition !== product.isSpecialEdition) {
      card.edition.hidden = !product.isSpecialEdition;
      card.edition.textContent = product.editionName ? `Edición especial · ${product.editionName}` : 'Edición especial';
    }
    if (!previous || previous.quantity !== product.quantity) {
      card.quantity.value = product.quantity;
    }
    card.product = product;
  }
  if (card.writable !== writable) {
    card.quantity.readOnly = !writable;
    card.actions.forEach(button => { button.disabled = !writable; });
    card.plus.disabled = !writable;
    card.writable = writable;
  }
  card.minus.disabled = !writable || product.quantity === 0;
  return card.node;
}

export function renderInventory(products, writable) {
  const totals = inventoryTotals(products);
  elements.distinct.textContent = number.format(totals.distinct);
  elements.units.textContent = number.format(totals.units);
  elements.reset.disabled = !writable || !totals.distinct;
  elements['open-registration'].disabled = !writable;

  const filtered = visibleProducts(products, elements.search.value);
  const ids = new Set(filtered.map(product => product.id));
  for (const [id, card] of cards) {
    if (!ids.has(id)) {
      card.node.remove();
      cards.delete(id);
    }
  }
  let current = elements.products.firstElementChild;
  for (const product of filtered) {
    const node = updateCard(product, writable);
    if (node !== current) elements.products.insertBefore(node, current);
    current = node.nextElementSibling;
  }
  elements.empty.hidden = filtered.length > 0;
  elements.empty.textContent = products.length
    ? 'No hay productos que coincidan con la búsqueda.'
    : writable ? 'Todavía no hay productos en el inventario.' : 'El inventario no está disponible.';
}

export function initializeForms() {
  const form = elements['register-form'];
  for (const [field, options] of [['category', CATEGORIES], ['platform', PLATFORMS]]) {
    form.elements[field].replaceChildren(...options.map(value => new Option(value, value)));
  }
  form.elements.quantity.defaultValue = DEFAULT_QUANTITY;
  form.elements.category.addEventListener('change', updateVariantOptions);
  form.elements.platform.addEventListener('change', updateVariantOptions);
  form.elements.variantChoice.addEventListener('change', updateVariantField);
  updateVariantOptions();
  form.elements.isSpecialEdition.addEventListener('change', updateEditionField);
  for (const dialog of [elements.registration, elements.decision]) {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  }
}

function updateEditionField() {
  const form = elements['register-form'];
  const checked = form.elements.isSpecialEdition.checked;
  elements['edition-field'].hidden = !checked;
  form.elements.editionName.disabled = !checked;
}

function updateVariantOptions() {
  const fields = elements['register-form'].elements;
  const isConsole = fields.category.value === 'Consola';
  elements['variant-choice-field'].hidden = !isConsole;
  fields.variantChoice.disabled = !isConsole;
  const options = variantOptions(fields.category.value, fields.platform.value);
  fields.variantChoice.replaceChildren(
    new Option('No especificada', ''),
    ...options.map(variant => new Option(variant, variant)),
    new Option('Otra variante', CUSTOM_VARIANT),
  );
  fields.customVariant.value = '';
  updateVariantField();
}

function updateVariantField() {
  const fields = elements['register-form'].elements;
  const custom = !fields.variantChoice.disabled && fields.variantChoice.value === CUSTOM_VARIANT;
  elements['variant-field'].hidden = !custom;
  fields.customVariant.disabled = !custom;
  if (!custom) fields.customVariant.value = '';
}

export function openRegistration() {
  const form = elements['register-form'];
  form.reset();
  updateVariantOptions();
  showFormError(form);
  updateEditionField();
  elements.registration.showModal();
}

export function openDecision({ title, message = '', confirm, name, candidates, reasons, allowSeparate = true, danger = false }) {
  const form = elements['decision-form'];
  const nameInput = form.elements.name;
  elements['decision-title'].textContent = title;
  elements['decision-message'].textContent = message;
  elements['decision-confirm'].textContent = confirm;
  elements['decision-confirm'].classList.toggle('danger', danger);
  elements['decision-confirm'].disabled = Boolean(candidates);
  elements['rename-field'].hidden = name === undefined;
  nameInput.disabled = name === undefined;
  nameInput.value = name ?? '';
  elements['create-separate'].hidden = !candidates || !allowSeparate;
  elements['create-separate'].disabled = elements['create-separate'].hidden;
  elements.candidates.hidden = !candidates;
  elements['candidate-list'].replaceChildren(...(candidates ?? []).map(product => {
    const label = document.createElement('label');
    label.className = 'candidate';
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'candidate';
    radio.value = product.id;
    radio.addEventListener('change', () => { elements['decision-confirm'].disabled = false; });
    const description = document.createElement('span');
    const reason = reasons?.get(product.id);
    description.textContent = `${product.name} · ${productDetails(product)} · Unidades: ${number.format(product.quantity)}` +
      (reason ? ` · ${reason}` : '');
    label.append(radio, description);
    return label;
  }));
  showFormError(form);
  elements.decision.showModal();
  if (name !== undefined) {
    nameInput.focus();
    nameInput.select();
  }
}

const deletedDate = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeStyle: 'short' });

export function renderTrash(trash, writable) {
  const focusWasInList = elements['trash-list'].contains(document.activeElement);
  elements['trash-count'].textContent = trash.length === 1
    ? '1 registro eliminado' : `${number.format(trash.length)} registros eliminados`;
  elements['trash-empty'].hidden = trash.length > 0;
  elements['empty-trash'].disabled = !writable || !trash.length;

  elements['trash-list'].replaceChildren(...trash.map(product => {
    const item = document.createElement('li');
    item.dataset.id = product.id;
    const title = document.createElement('h3');
    title.textContent = product.name;
    const details = document.createElement('p');
    details.textContent = productDetails(product);
    const metadata = document.createElement('p');
    const time = document.createElement('time');
    time.dateTime = product.deletedAt;
    time.textContent = deletedDate.format(new Date(product.deletedAt));
    metadata.append(`Cantidad original: ${number.format(product.quantity)} · Eliminado el `, time);
    const actions = document.createElement('div');
    actions.className = 'dialog-actions';
    for (const [action, label] of [['restore', 'Restaurar'], ['discard', 'Eliminar permanentemente']]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.action = action;
      button.disabled = !writable;
      button.textContent = label;
      button.setAttribute('aria-label', `${label}: ${product.name}`);
      actions.append(button);
    }
    item.append(title, details, metadata, actions);
    return item;
  }));
  if (focusWasInList) elements['close-trash'].focus();
}
