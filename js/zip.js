// ZIP sin compresión. XLSX solo necesita empaquetar un conjunto pequeño de XML.
const encoder = new TextEncoder();

const crcTable = Uint32Array.from({ length: 256 }, (_, byte) => {
  let remainder = byte;
  for (let bit = 0; bit < 8; bit++) {
    remainder = (remainder >>> 1) ^ ((remainder & 1) ? 0xedb88320 : 0);
  }
  return remainder;
});

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 0xff];
  return (crc ^ 0xffffffff) >>> 0;
}

function header(size, signature) {
  const view = new DataView(new ArrayBuffer(size));
  view.setUint32(0, signature, true);
  return view;
}

export function packageZip(files, mimeType) {
  const records = [];
  const directory = [];
  let offset = 0;
  let directorySize = 0;

  for (const [path, text] of Object.entries(files)) {
    const name = encoder.encode(path);
    const data = encoder.encode(text);
    const checksum = crc32(data);

    const local = header(30, 0x04034b50);
    local.setUint16(4, 20, true);
    local.setUint16(12, 0x0021, true); // 1 de enero de 1980, fecha mínima de ZIP.
    local.setUint32(14, checksum, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, name.length, true);
    records.push(local.buffer, name, data);

    const entry = header(46, 0x02014b50);
    entry.setUint16(4, 20, true);
    entry.setUint16(6, 20, true);
    entry.setUint16(14, 0x0021, true);
    entry.setUint32(16, checksum, true);
    entry.setUint32(20, data.length, true);
    entry.setUint32(24, data.length, true);
    entry.setUint16(28, name.length, true);
    entry.setUint32(42, offset, true);
    directory.push(entry.buffer, name);

    offset += local.byteLength + name.length + data.length;
    directorySize += entry.byteLength + name.length;
  }

  if (offset + directorySize + 22 > 0xffffffff) {
    throw new Error('El archivo supera el límite del formato de exportación.');
  }
  const end = header(22, 0x06054b50);
  end.setUint16(8, directory.length / 2, true);
  end.setUint16(10, directory.length / 2, true);
  end.setUint32(12, directorySize, true);
  end.setUint32(16, offset, true);
  return new Blob([...records, ...directory, end.buffer], { type: mimeType });
}
