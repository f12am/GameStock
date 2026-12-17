# GameStock

GameStock facilita el conteo físico de videojuegos, consolas, mandos y accesorios. Permite registrar productos, ajustar cantidades, buscar, revisar posibles duplicados y consultar los totales del inventario. Los resultados se trasladan manualmente al sistema oficial.

La versión en producción es v1.0.0. v1.1.0 incorpora la exportación a Excel y está en desarrollo. Usa HTML5, CSS3, JavaScript sin frameworks, ES Modules y LocalStorage. GitHub Pages sirve los archivos estáticos.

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

## Exportar el inventario a Excel

Pulsa **Exportar a Excel** detrás de un inventario con al menos un producto. Recibirás un archivo con el nombre `GameStock_AAAA-MM-DD.xlsx`, fechado según el dispositivo, y una única hoja **Inventario**. Incluye todo el inventario activo ordenado por descripción, incluso con una búsqueda aplicada. Conserva los productos con stock cero y suma el stock en la fila **TOTAL**.

El archivo contiene CÓD, CÓDIGO, CLASE, DESCRIPCIÓN, MARCA, COLOR, U. MED., STOCK ACTUAL, COSTO COMPRA y CAPITAL. Las cantidades son números, las descripciones son texto literal y las celdas sin datos quedan vacías. El encabezado tiene filtros y permanece fijo.

La exportación lee el estado confirmado por GameStock. Genera SpreadsheetML y lo empaqueta en un ZIP sin compresión mediante JavaScript nativo. El formato permite controlar el tipo de cada celda, los estilos, los filtros y la fila inmovilizada sin usar una biblioteca externa. El total admite hasta 15 dígitos para mantener la precisión de Excel.

Si el navegador admite compartir archivos XLSX, aparece **Guardar Excel en Archivos** después de preparar la descarga. Elige **Guardar en Archivos** en la hoja del dispositivo. El soporte depende de la versión del navegador y del sistema. La operación en Brave para iPad está pendiente de validación física.

Para probar, ejecuta Live Server en un puerto aislado, registra productos ficticios, deja un filtro activo y exporta. Comprueba el total, las filas, los tipos de las celdas y que el inventario sigue disponible después de recargar.
## Datos y pruebas

El inventario, la papelera y el respaldo se guardan juntos en LocalStorage. La primera carga migra los datos anteriores del mismo origen, conserva sus atributos y asigna una variante nula cuando faltaba. La clave anterior se retira después de verificar la escritura nueva. El tema tiene su propia clave.

LocalStorage separa los datos por **origen** (protocolo, host y puerto) y perfil de navegador. El inventario de Live Server no aparece automáticamente en GitHub Pages. Cada navegador, perfil y dispositivo mantiene su propio inventario. Borrar los datos del sitio o cerrar una sesión privada puede eliminar sus registros. Cuando falla el guardado, GameStock informa del problema y conserva el estado confirmado.

El sitio de GitHub Pages es público y la aplicación guarda el inventario en el navegador en texto legible, sin autenticación ni sincronización. HTTPS protege la entrega de la página. Evita guardar información confidencial en perfiles compartidos o en un origen con otras aplicaciones. Dos subrutas bajo el mismo host `github.io` comparten origen. Los límites de cuota dependen del navegador y, sin Web Locks, pueden competir dos escrituras simultáneas. [Privacidad y HTTPS en GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)

Para probar el borrado o reinicio usa datos ficticios en un perfil de prueba o en otro puerto de Live Server. Consulta `tests/test-cases.md` para los casos de aceptación.

## Producción y desarrollo

El sitio en producción se aloja en https://f12am.github.io/GameStock/. Abre el mismo perfil de navegador y origen para conservar el acceso al inventario existente. La página `backup.html` del mismo sitio permite guardar un respaldo JSON antes de actualizar.

Trabaja en `develop` o en una rama aislada. Con aprobación del propietario, integra la versión en `main` de `f12am/GameStock` y conserva el origen actual de Pages y su configuración `main` / `/(root)` con HTTPS.
## Estructura

- `index.html` y `css/styles.css` contienen la interfaz. `.nojekyll` indica a GitHub Pages que sirva los archivos estáticos sin procesarlos con Jekyll.
- `js/app.js` coordina las acciones. `js/ui.js` gestiona la presentación.
- `js/export.js` genera la hoja de inventario y `js/zip.js` empaqueta el archivo XLSX.
- `js/products.js` contiene el modelo de producto, el conteo y la búsqueda. `js/inventory-state.js` gestiona las transiciones de papelera y reinicio.
- `js/config.js` centraliza listas, reglas y claves. `js/validators.js` aplica la cadena de duplicados. `js/storage.js` valida, migra y persiste los datos.
- `tools/serve.mjs` es un servidor local opcional. `tests/test-cases.md` documenta la aceptación y `CHANGELOG.md` registra las versiones.
