# GameStock v1.0.0

GameStock facilita el conteo físico de videojuegos, consolas, mandos y accesorios. Permite registrar productos, ajustar cantidades, buscar, revisar posibles duplicados y consultar los totales del inventario. Los resultados se trasladan manualmente al sistema oficial.

Primera versión estable candidata a publicación. Usa HTML5, CSS3, JavaScript sin frameworks, ES Modules y LocalStorage. GitHub Pages sirve los archivos estáticos.

## Ejecutar con Live Server de VS Code

1. En VS Code, abre la carpeta `D:\GameStock`.
2. En `index.html`, elige **Open with Live Server** o pulsa **Go Live** con la extensión que ya tienes instalada.
3. Usa la dirección HTTP que abre Live Server y deja activo el servidor mientras pruebas. Mantén el mismo protocolo, host y puerto para encontrar tu inventario en el mismo perfil.

La aplicación funciona con archivos estáticos y ES Modules. Node.js es opcional. Si está disponible, ejecuta `node tools/serve.mjs 8001` desde la carpeta del proyecto y abre http://127.0.0.1:8001/.

## Conteo y recuperación

- Registra un nombre, categoría y plataforma. Para consolas puedes incluir el modelo en el nombre, elegir una variante sugerida o indicar una propia en **Otra variante**. En mandos, escribe el color o característica en el nombre completo. Las ediciones especiales se pueden registrar en cualquier categoría. Las variantes de registros anteriores se siguen mostrando.
- Una coincidencia exacta inequívoca acumula unidades. Las sugerencias muestran su motivo y permiten elegir un registro, crear por separado o cancelar. Una equivalencia como GTA V y GTA 5 requiere confirmación.
- Al eliminar un producto, se mueve a **Eliminados recientemente**. Accede desde el icono de papelera del encabezado. Puedes restaurar la cantidad original, confirmar la acumulación si ya existe la misma identidad, borrar permanentemente o vaciar la papelera. Los registros vencen a los siete días y se limpian al iniciar o abrir la papelera.
- **Reiniciar conteo** conserva la papelera, el tema y un respaldo del inventario activo. **Deshacer** está disponible después de recargar. El respaldo se consume al restaurarlo o se invalida con la siguiente modificación válida del inventario activo. Buscar, alternar el tema y navegar conservan el respaldo.

## Datos y pruebas

El inventario, la papelera y el respaldo se guardan juntos en LocalStorage. La primera carga migra los datos anteriores del mismo origen, conserva sus atributos y asigna una variante nula cuando faltaba. La clave anterior se retira después de verificar la escritura nueva. El tema tiene su propia clave.

LocalStorage separa los datos por **origen** (protocolo, host y puerto) y perfil de navegador. El inventario de Live Server no aparece automáticamente en GitHub Pages. Cada navegador, perfil y dispositivo mantiene su propio inventario. Borrar los datos del sitio o cerrar una sesión privada puede eliminar sus registros. Cuando falla el guardado, GameStock informa del problema y conserva el estado confirmado.

El sitio de GitHub Pages es público y la aplicación guarda el inventario en el navegador en texto legible, sin autenticación ni sincronización. HTTPS protege la entrega de la página. Evita guardar información confidencial en perfiles compartidos o en un origen con otras aplicaciones. Dos subrutas bajo el mismo host `github.io` comparten origen. Los límites de cuota dependen del navegador y, sin Web Locks, pueden competir dos escrituras simultáneas. [Privacidad y HTTPS en GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)

Para probar el borrado o reinicio usa datos ficticios en un perfil de prueba o en otro puerto de Live Server. Consulta `tests/test-cases.md` para los casos de aceptación.

## Publicar en GitHub Pages

Realiza estos pasos después de aprobar la revisión de privacidad de los metadatos Git y autorizar la publicación. GitHub Pages con GitHub Free requiere que el repositorio sea público. Confirma la visibilidad y el plan antes de publicar. [Disponibilidad de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

1. Publica el commit aprobado en `main` y la etiqueta `v1.0.0`.
2. En el repositorio de GitHub, abre **Settings → Pages**. Selecciona **Deploy from a branch**, rama **main** y carpeta **/(root)**. Pulsa **Save**.
3. Cuando termine el despliegue, activa o confirma **Enforce HTTPS** y abre **Visit site**. Con el dominio predeterminado, la URL prevista es `https://fabricioarr08-prog.github.io/GameStock/`.
4. Prueba esa URL con datos ficticios en un perfil aislado. Comprueba el certificado y la redirección desde HTTP, la carga de los módulos, el registro, la recarga, la papelera y el reinicio con recuperación. El inventario de producción empieza en ese origen.

[Configurar el origen de publicación](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Forzar HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)

### Ramas y versión

`main` contiene la versión estable que sirve Pages. `develop` se utiliza para futuras versiones. La integración de `v1.0.0` se propone como avance rápido. Antes de ejecutarla, vuelve a comprobar el remoto, la ausencia de `develop` y de la etiqueta, y que el historial aprobado coincide con `origin/main`.

```powershell
Set-Location D:\GameStock
git fetch origin --tags
git status --short --branch
git branch --all
git tag --list v1.0.0
git rev-list --left-right --count HEAD...origin/main
```

Si `main` sigue en `0  0` respecto de `origin/main`, `develop` y `v1.0.0` aún no existen, y ya se resolvió la revisión y existe autorización:

```powershell
git switch -c develop
git add -- .gitignore .nojekyll AGENTS.md CHANGELOG.md README.md index.html css/styles.css js tests/test-cases.md tools/serve.mjs
git diff --cached --check
git commit -m "release: GameStock v1.0.0"
git switch main
git merge --ff-only develop
git tag -a v1.0.0 -m "GameStock v1.0.0"
git push --atomic origin main develop refs/tags/v1.0.0
git branch --set-upstream-to=origin/develop develop
```

Detén la secuencia si un comando falla o si el remoto cambió. Un correo `noreply` configurado para commits futuros no cambia los metadatos de los commits existentes. [Configurar el correo de Git](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address)

## Roadmap v1.1.0 — Cloud & Security

- Autenticación privada con Supabase Authentication y registro público deshabilitado.
- PostgreSQL con Row Level Security, guardado remoto y recuperación entre dispositivos.
- Indicadores de sincronización y prevención de conflictos.
- Evaluación del cifrado local y de un dominio personalizado.

## Estructura

- `index.html` y `css/styles.css` contienen la interfaz. `.nojekyll` indica a GitHub Pages que sirva los archivos estáticos sin procesarlos con Jekyll.
- `js/app.js` coordina las acciones. `js/ui.js` gestiona la presentación.
- `js/products.js` contiene el modelo de producto, el conteo y la búsqueda. `js/inventory-state.js` gestiona las transiciones de papelera y reinicio.
- `js/config.js` centraliza listas, reglas y claves. `js/validators.js` aplica la cadena de duplicados. `js/storage.js` valida, migra y persiste los datos.
- `tools/serve.mjs` es un servidor local opcional. `tests/test-cases.md` documenta la aceptación y `CHANGELOG.md` registra las versiones.
