import { inventoryTotals } from './products.js';
import { nameContainsVariant, normalize } from './validators.js';
import { packageZip } from './zip.js';

const mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const spreadsheet = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const relationships = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const headings = ['CÓD', 'CÓDIGO', 'CLASE', 'DESCRIPCIÓN', 'MARCA', 'COLOR', 'U. MED.',
  'STOCK ACTUAL', 'COSTO COMPRA', 'CAPITAL'];
const widths = [12, 15, 17, 64, 15, 14, 13, 18, 18, 16];
const collator = new Intl.Collator('es-PE', { sensitivity: 'base', numeric: true });

function description(product) {
  const parts = [product.name];
  const edition = product.isSpecialEdition ? product.editionName || 'EDICIÓN ESPECIAL' : null;
  const platform = normalize(product.platform) === 'no aplica' ? null : product.platform;
  for (const detail of [product.variant, edition, platform]) {
    if (detail && !parts.some(part => nameContainsVariant(part, detail))) parts.push(detail);
  }
  return parts.join(' · ');
}

function escapeText(value) {
  if (value.length > 32767) throw new Error('Una descripción supera el límite de texto de Excel.');
  return value
    .replace(/_x[0-9a-f]{4}_/gi, sequence => '_x005F_' + sequence.slice(1))
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u000d\ud800-\udfff\ufffe\uffff]/gu, character =>
      '_x' + character.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0') + '_')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function rowXml(values, row, style, height) {
  const cells = values.map((value, column) => {
    const cellStyle = typeof style === 'number' ? style : column === 3 ? 3 : 0;
    const attributes = 'r="' + String.fromCharCode(65 + column) + row + '" s="' + cellStyle + '"';
    if (value === null) return cellStyle ? '<c ' + attributes + '/>' : '';
    if (typeof value === 'number') return '<c ' + attributes + ' t="n"><v>' + value + '</v></c>';
    // Las celdas inlineStr nunca se interpretan como fórmulas, incluso cuando empiezan por =.
    return '<c ' + attributes + ' t="inlineStr"><is><t xml:space="preserve">' +
      escapeText(value) + '</t></is></c>';
  });
  return '<row r="' + row + '"' + (height ? ' ht="' + height + '" customHeight="1"' : '') +
    '>' + cells.join('') + '</row>';
}

const styles = xml + '<styleSheet xmlns="' + spreadsheet + '">' +
  '<fonts count="3"><font><sz val="11"/><name val="Calibri"/></font>' +
  '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>' +
  '<font><b/><sz val="11"/><color rgb="FF252853"/><name val="Calibri"/></font></fonts>' +
  '<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
  '<fill><patternFill patternType="solid"><fgColor rgb="FF4144A1"/><bgColor indexed="64"/></patternFill></fill>' +
  '<fill><patternFill patternType="solid"><fgColor rgb="FFE9EAFB"/><bgColor indexed="64"/></patternFill></fill></fills>' +
  '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
  '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
  '<cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
  '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>' +
  '<xf numFmtId="0" fontId="2" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1"/>' +
  '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs>' +
  '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';

function relationshipFile(items) {
  const namespace = 'http://schemas.openxmlformats.org/package/2006/relationships';
  return xml + '<Relationships xmlns="' + namespace + '">' + items.map(([id, type, target]) =>
    '<Relationship Id="' + id + '" Type="' + relationships + '/' + type + '" Target="' + target + '"/>'
  ).join('') + '</Relationships>';
}

function worksheet(products, units) {
  const entries = products.map(product => ({ product, label: description(product) }))
    .sort((left, right) => collator.compare(left.label, right.label));
  const rows = [rowXml(headings, 1, 1)];
  entries.forEach(({ product, label }, index) => {
    const doubleWidth = label.replace(/[^\u0000-\u00ff]/gu, 'xx');
    const lineCount = doubleWidth.split(/\r\n|\r|\n/)
      .reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / 56)), 0);
    const height = lineCount > 1 ? Math.min(409, lineCount * 16) : 0;
    rows.push(rowXml([null, null, product.category.toLocaleUpperCase('es'), label, null, null,
      'UNIDAD', product.quantity, null, null], index + 2, undefined, height));
  });
  const lastProductRow = entries.length + 1;
  rows.push(rowXml([null, null, null, 'TOTAL', null, null, null, units, null, null], lastProductRow + 1, 2));
  const columns = widths.map((width, index) =>
    '<col min="' + (index + 1) + '" max="' + (index + 1) + '" width="' + width + '" customWidth="1"/>'
  );
  return xml + '<worksheet xmlns="' + spreadsheet + '">' +
    '<dimension ref="A1:J' + (lastProductRow + 1) + '"/>' +
    '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' +
    '<selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews>' +
    '<cols>' + columns.join('') + '</cols><sheetData>' + rows.join('') +
    '</sheetData><autoFilter ref="A1:J' + lastProductRow + '"/></worksheet>';
}

export function createInventoryExcel(products, date = new Date()) {
  if (!products.length) throw new Error('El inventario está vacío.');
  if (products.length > 1048574) throw new Error('El inventario supera el límite de filas de Excel.');
  const { units } = inventoryTotals(products);
  if (units > 999999999999999) throw new Error('El total supera los 15 dígitos exactos de Excel.');

  const contentTypes = xml + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/xl/workbook.xml" ContentType="' + mimeType + '.main+xml"/>' +
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
    '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>';
  const workbook = xml + '<workbook xmlns="' + spreadsheet + '" xmlns:r="' + relationships +
    '"><bookViews><workbookView/></bookViews><sheets><sheet name="Inventario" sheetId="1" r:id="rId1"/></sheets></workbook>';
  const blob = packageZip({
    '[Content_Types].xml': contentTypes,
    '_rels/.rels': relationshipFile([['rId1', 'officeDocument', 'xl/workbook.xml']]),
    'xl/_rels/workbook.xml.rels': relationshipFile([
      ['rId1', 'worksheet', 'worksheets/sheet1.xml'], ['rId2', 'styles', 'styles.xml'],
    ]),
    'xl/workbook.xml': workbook,
    'xl/styles.xml': styles,
    'xl/worksheets/sheet1.xml': worksheet(products, units),
  }, mimeType);

  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return { blob, filename: 'GameStock_' + date.getFullYear() + '-' + month + '-' + day + '.xlsx' };
}

export function downloadExcel({ blob, filename }) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.hidden = true;
  try {
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    // Conserva el Blob mientras Safari o Brave inician la descarga.
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
}
