import { CUSTOM_VARIANT, DEFAULT_THEME } from './config.js';
import { createInventoryExcel, downloadExcel } from './export.js';
import {
  changeQuantity, findProduct, registerProduct, renameProduct,
} from './products.js';
import { inventoryRepository, migrateInventory, preferencesRepository, StorageConflict } from './storage.js';
import {
  discardProduct, emptyInventory, expireTrash, replaceProducts, resetInventory,
  restoreCandidates, restoreProduct, trashProduct, undoReset,
} from './inventory-state.js';
import { checkRegistration } from './validators.js';
import {
  elements, initializeForms, openDecision, openRegistration, renderInventory, renderTrash,
  showFormError, showNotice, showSaveStatus, showTheme,
} from './ui.js';

let inventory = { value: emptyInventory(), raw: null };
let inventoryInitialized = false;
let preferences = { value: { theme: DEFAULT_THEME }, raw: null };
let inventoryReadable = false;
let preferencesReadable = false;
let queue = Promise.resolve();
let decision = null;

function refreshInventory() {
  try {
    inventory = inventoryRepository.load();
    inventoryReadable = true;
    showSaveStatus(inventory.raw === null ? 'Almacenamiento local disponible' : 'Guardado en este navegador');
  } catch (error) {
    inventoryReadable = false;
    showSaveStatus(error.message, 'error');
  }
  renderState();
}

function renderState() {
  renderInventory(inventory.value.products, inventoryReadable);
  elements['open-trash'].disabled = !inventoryInitialized;
  exportButton.disabled = !inventoryInitialized;
  elements['reset-recovery'].hidden = !inventory.value.resetBackup;
  elements['undo-reset'].disabled = !inventoryReadable;
  if (elements.trash.open) renderTrash(inventory.value.trash, inventoryReadable);
}

function refreshPreferences() {
  try {
    preferences = preferencesRepository.load();
    preferencesReadable = true;
  } catch (error) {
    preferencesReadable = false;
    showNotice(error.message);
  }
  elements.theme.disabled = !preferencesReadable;
  showTheme(preferences.value.theme);
}

function enqueue(task) {
  const operation = queue.then(task);
  queue = operation.catch(() => {});
  return operation;
}

async function saveInventory(next) {
  if (next === inventory.value) return;
  showSaveStatus('Guardando inventario…', 'pending');
  try {
    inventory = await inventoryRepository.save(inventory.raw, next);
  } catch (error) {
    if (error instanceof StorageConflict) refreshInventory();
    showSaveStatus(error.message, 'error');
    throw error;
  }
  showSaveStatus('Guardado en este navegador');
  renderState();
}

function saveProducts(products) {
  return saveInventory(replaceProducts(inventory.value, products));
}

function ensureAvailable() {
  if (!inventoryReadable) throw new Error('El inventario guardado no está disponible.');
}

function ensureCurrent(raw) {
  ensureAvailable();
  if (inventory.raw !== raw) throw new StorageConflict();
}

function decide(options, apply) {
  decision = { apply, pending: false };
  openDecision(options);
}

const registrationForm = elements['register-form'];
const decisionForm = elements['decision-form'];

initializeForms();
refreshPreferences();

elements.search.addEventListener('input', () => renderInventory(inventory.value.products, inventoryReadable));
elements['open-registration'].addEventListener('click', openRegistration);

const exportButton = document.getElementById('export-excel');
const shareButton = document.getElementById('share-excel');

function buildExcel() {
  // Lee el inventario completo confirmado, incluso si hay una búsqueda activa.
  return createInventoryExcel(inventoryRepository.load().value.products);
}

exportButton.addEventListener('click', () => {
  try {
    const spreadsheet = buildExcel();
    if (typeof File === 'function' && typeof navigator.canShare === 'function') {
      const files = [new File([spreadsheet.blob], spreadsheet.filename, { type: spreadsheet.blob.type })];
      shareButton.hidden = !navigator.canShare({ files });
    }
    downloadExcel(spreadsheet);
  } catch (error) {
    showNotice(error.message || 'No se pudo generar el archivo de Excel.');
  }
});

shareButton.addEventListener('click', async () => {
  try {
    const { blob, filename } = buildExcel();
    await navigator.share({ files: [new File([blob], filename, { type: blob.type })] });
  } catch (error) {
    if (error.name !== 'AbortError') showNotice(error.message || 'No se pudo compartir el archivo de Excel.');
  }
});

registrationForm.addEventListener('submit', async event => {
  event.preventDefault();
  const button = event.submitter ?? registrationForm.querySelector('[type="submit"]');
  if (button.disabled) return;
  const fields = registrationForm.elements;
  const variantChoice = fields.variantChoice.disabled ? '' : fields.variantChoice.value;
  const input = {
    name: fields.name.value,
    category: fields.category.value,
    platform: fields.platform.value,
    isSpecialEdition: fields.isSpecialEdition.checked,
    editionName: fields.editionName.value,
    variant: variantChoice === CUSTOM_VARIANT ? fields.customVariant.value : variantChoice,
    variantMode: variantChoice === CUSTOM_VARIANT ? 'custom' : variantChoice ? 'preset' : null,
    quantity: fields.quantity.value,
  };
  button.disabled = true;
  showFormError(registrationForm);
  try {
    await enqueue(async () => {
      ensureAvailable();
      const result = checkRegistration(inventory.value.products, input);
      if (result.type === 'choice') {
        if (!elements.registration.open) return;
        const raw = inventory.raw;
        decide({
          title: 'Revisar posibles duplicados',
          message: result.unidentifiedEdition
            ? 'Hay ediciones especiales sin nombre. Selecciona un registro solo si corresponde a la misma edición.'
            : 'Selecciona un registro para sumar las unidades o crea un producto independiente.',
          confirm: 'Acumular',
          candidates: result.candidates,
          reasons: result.reasons,
        }, async (choice, form) => {
          ensureCurrent(raw);
          const id = choice === 'separate' ? null : form.get('candidate');
          if (choice !== 'separate' && !result.candidates.some(product => product.id === id)) {
            throw new Error('Selecciona el producto en el que quieres acumular.');
          }
          await saveProducts(registerProduct(inventory.value.products, result.input, id));
          elements.registration.close();
          showNotice(id ? 'Unidades acumuladas.' : 'Producto registrado.');
        });
        return;
      }
      const id = result.type === 'merge' ? result.id : null;
      await saveProducts(registerProduct(inventory.value.products, result.input, id));
      elements.registration.close();
      showNotice(id ? 'Unidades acumuladas.' : 'Producto registrado.');
    });
  } catch (error) {
    showFormError(registrationForm, error.message);
  } finally {
    button.disabled = false;
  }
});

decisionForm.addEventListener('submit', async event => {
  event.preventDefault();
  const currentDecision = decision;
  if (!currentDecision || currentDecision.pending) return;
  const choice = event.submitter?.value ?? 'confirm';
  const data = new FormData(decisionForm);
  const buttons = [...decisionForm.querySelectorAll('button')];
  const disabled = buttons.map(button => button.disabled);
  currentDecision.pending = true;
  buttons.forEach(button => { button.disabled = true; });
  showFormError(decisionForm);
  try {
    await enqueue(() => currentDecision.apply(choice, data));
    elements.decision.close();
    if (elements.trash.open && !elements.trash.contains(document.activeElement)) {
      elements['close-trash'].focus();
    } else if (!elements.trash.open && document.activeElement === document.body) {
      const next = inventory.value.resetBackup ? elements['undo-reset'] : elements['open-registration'];
      next.focus();
    }
  } catch (error) {
    showFormError(decisionForm, error.message);
  } finally {
    buttons.forEach((button, index) => { button.disabled = disabled[index]; });
    currentDecision.pending = false;
  }
});

for (const dialog of [elements.decision, elements.registration]) {
  dialog.addEventListener('cancel', event => {
    if (decision?.pending || registrationForm.querySelector('[type="submit"]').disabled) {
      event.preventDefault();
    }
  });
}

function updateQuantity(id, value, relative, input) {
  enqueue(async () => {
    ensureAvailable();
    await saveProducts(changeQuantity(inventory.value.products, id, value, relative));
  }).catch(error => {
    const saved = inventory.value.products.find(product => product.id === id);
    if (input?.isConnected && saved) input.value = saved.quantity;
    showNotice(error.message);
  });
}

elements.products.addEventListener('change', event => {
  const input = event.target;
  if (!input.matches('.quantity')) return;
  updateQuantity(input.closest('li').dataset.id, input.value, false, input);
});

elements.products.addEventListener('keydown', event => {
  if (event.key === 'Enter' && event.target.matches('.quantity')) {
    event.preventDefault();
    event.target.blur();
  }
});

elements.products.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const id = button.closest('li').dataset.id;
  const action = button.dataset.action;
  if (action === 'increment' || action === 'decrement') {
    updateQuantity(id, action === 'increment' ? 1 : -1, true);
    return;
  }

  const product = inventory.value.products.find(item => item.id === id);
  if (!product) return;
  const menu = button.closest('details');
  menu.open = false;
  menu.querySelector('summary').focus();
  const raw = inventory.raw;
  if (action === 'rename') {
    decide({ title: 'Editar nombre', confirm: 'Guardar nombre', name: product.name },
      async (_, form) => {
        ensureCurrent(raw);
        await saveProducts(renameProduct(inventory.value.products, id, form.get('name')));
        showNotice('Nombre actualizado.');
      });
  } else {
    decide({
      title: 'Eliminar producto',
      message: `«${product.name}» se moverá a Eliminados recientemente durante siete días.`,
      confirm: 'Eliminar',
      danger: true,
    }, async () => {
      ensureCurrent(raw);
      await saveInventory(trashProduct(inventory.value, id));
      elements['open-registration'].focus();
      showNotice('Producto enviado a la papelera.');
    });
  }
});

elements.reset.addEventListener('click', () => {
  const raw = inventory.raw;
  decide({
    title: 'Reiniciar conteo',
    message: 'Se guardará un respaldo del inventario activo. Podrás deshacer el reinicio hasta que modifiques el nuevo conteo.',
    confirm: 'Reiniciar conteo',
    danger: true,
  }, async () => {
    ensureCurrent(raw);
    await saveInventory(resetInventory(inventory.value));
    showNotice('Conteo reiniciado. Usa Deshacer para recuperarlo.');
  });
});

elements.theme.addEventListener('click', async () => {
  elements.theme.disabled = true;
  try {
    preferences = await preferencesRepository.save(preferences.raw, {
      theme: preferences.value.theme === 'dark' ? 'light' : 'dark',
    });
    showTheme(preferences.value.theme);
    showNotice('Tema guardado.');
  } catch (error) {
    if (error instanceof StorageConflict) refreshPreferences();
    showNotice(error.message);
  } finally {
    elements.theme.disabled = !preferencesReadable;
  }
});

window.addEventListener('storage', event => {
  if (inventoryInitialized && (event.key === null || event.key === inventoryRepository.key)) {
    refreshInventory();
  }
  if (event.key === null || event.key === preferencesRepository.key) refreshPreferences();
});

elements['undo-reset'].addEventListener('click', async () => {
  const raw = inventory.raw;
  try {
    await enqueue(async () => {
      ensureCurrent(raw);
      await saveInventory(undoReset(inventory.value));
      elements.reset.focus();
      showNotice('Conteo anterior recuperado.');
    });
  } catch (error) {
    showNotice(error.message);
  }
});

async function cleanExpiredTrash() {
  ensureAvailable();
  await saveInventory(expireTrash(inventory.value));
}

elements['open-trash'].addEventListener('click', async () => {
  elements['trash-error'].textContent = '';
  renderTrash(inventory.value.trash, inventoryReadable);
  elements.trash.showModal();
  try {
    await enqueue(cleanExpiredTrash);
  } catch (error) {
    elements['trash-error'].textContent = error.message;
  }
});

elements['close-trash'].addEventListener('click', () => elements.trash.close());

elements['empty-trash'].addEventListener('click', () => {
  const raw = inventory.raw;
  decide({
    title: 'Vaciar papelera',
    message: 'Se eliminarán permanentemente todos los registros de la papelera.',
    confirm: 'Vaciar papelera',
    danger: true,
  }, async () => {
    ensureCurrent(raw);
    await saveInventory({ ...inventory.value, trash: [] });
  });
});

elements['trash-list'].addEventListener('click', async event => {
  const button = event.target.closest('button[data-action]');
  if (!button || button.disabled) return;
  const { id } = button.closest('li').dataset;
  const raw = inventory.raw;
  elements['trash-error'].textContent = '';
  try {
    await enqueue(async () => {
      ensureCurrent(raw);
      const product = findProduct(inventory.value.trash, id);
      if (button.dataset.action === 'discard') {
        decide({
          title: 'Eliminar permanentemente',
          message: `«${product.name}» se eliminará de la papelera y no podrá recuperarse.`,
          confirm: 'Eliminar permanentemente',
          danger: true,
        }, async () => {
          ensureCurrent(raw);
          await saveInventory(discardProduct(inventory.value, id));
        });
        return;
      }

      const current = expireTrash(inventory.value);
      if (!current.trash.some(item => item.id === id)) {
        throw new Error('El periodo de conservación de este registro terminó.');
      }
      const candidates = restoreCandidates(current, id);
      if (candidates.length) {
        decide({
          title: 'Restaurar producto existente',
          message: 'Selecciona un producto con la misma identidad para acumular la cantidad original.',
          confirm: 'Restaurar y acumular',
          candidates,
          allowSeparate: false,
        }, async (_, form) => {
          ensureCurrent(raw);
          const current = expireTrash(inventory.value);
          if (!current.trash.some(item => item.id === id)) {
            throw new Error('El periodo de conservación de este registro terminó.');
          }
          await saveInventory(restoreProduct(current, id, form.get('candidate')));
        });
        return;
      }
      await saveInventory(restoreProduct(current, id));
    });
  } catch (error) {
    elements['trash-error'].textContent = error.message;
  }
});

try {
  await migrateInventory();
  inventoryInitialized = true;
  refreshInventory();
  if (inventoryReadable) await enqueue(cleanExpiredTrash);
} catch (error) {
  inventoryInitialized = true;
  showSaveStatus(error.message, 'error');
  renderState();
}
