import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const host = '127.0.0.1';
const port = Number(process.argv[2] ?? 8000);
const contentTypes = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
};

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('Indica un puerto entero entre 1 y 65535.');
  process.exit(1);
}

const server = createServer(async (request, response) => {
  const path = request.url.split('?')[0];
  const file = path === '/' ? '/index.html' : path;
  const allowedFile = /^\/(?:index\.html|css\/[\w-]+\.css|js\/[\w-]+\.js)$/.test(file);

  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  if (!allowedFile) {
    response.writeHead(404).end();
    return;
  }

  try {
    const content = await readFile(new URL(`..${file}`, import.meta.url));
    const extension = file.split('.').pop();
    response.writeHead(200, {
      'Content-Type': contentTypes[extension],
      'Cache-Control': 'no-store',
    });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch (error) {
    response.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
  }
});

server.on('error', (error) => {
  console.error(`No se pudo iniciar el servidor (${error.code}).`);
  process.exitCode = 1;
});
server.listen(port, host, () => console.log(`GameStock disponible en http://${host}:${port}/`));
