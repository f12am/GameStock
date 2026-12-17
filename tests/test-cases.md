# Casos de aceptación de GameStock

Usar únicamente productos ficticios. Ejecutar las pruebas destructivas en un perfil u origen de prueba aislado.

| Caso | Acción y resultado esperado |
| --- | --- |
| Alta y cantidad inicial | Registrar un videojuego con nombre, categoría y plataforma. Debe aparecer con cantidad 1. Un nombre vacío debe rechazarse. |
| Incremento y decremento | Usar + y −. La cantidad y los totales deben actualizarse. Al llegar a cero, el producto sigue visible y no baja de cero. |
| Cantidad manual | Cambiar el valor a 12 y luego a 0. Probar −1 y 1.5. Solo los enteros válidos se guardan. |
| Límites | Probar un valor superior a `Number.MAX_SAFE_INTEGER`, un incremento en el máximo y una acumulación que supere el máximo. Ninguna modificación inválida debe guardarse. |
| Duplicado exacto | Registrar el mismo producto variando espacios y mayúsculas. Debe acumular en el registro existente. |
| Iniciales del nombre | Registrar Grand Theft Auto V y luego GTA V. Debe ofrecer acumular, crear por separado o cancelar. Repetir para comprobar las tres opciones. |
| Iniciales de la edición | Registrar Spider-Man con Game of the Year y luego con GOTY. Debe presentar la coincidencia para confirmación. |
| Iniciales simultáneas | Acortar el nombre y la edición de un mismo producto. Debe aparecer como candidato e indicar la cantidad actual. |
| Categoría y plataforma | Repetir un nombre en dos plataformas y en dos categorías. Deben conservarse como registros independientes. |
| Variantes | Registrar DualSense, DualSense Black y DualSense White, además de PS5 Slim y PS5 Pro. Deben permanecer independientes. |
| Ediciones | Registrar versiones estándar, GOTY y Deluxe. Deben quedar separadas. El campo de edición aparece al marcar la casilla y se ignora al desmarcarla. |
| Edición sin nombre | Repetir una edición sin nombre y comprobar que pide confirmación. Probar también el alta frente a una edición identificada y comprobar que advierte del posible conflicto. |
| Cambiar nombre | Renombrar un producto y recargar. Intentar luego renombrarlo para provocar un duplicado exacto. El segundo cambio debe rechazarse. |
| Eliminar | Cancelar una eliminación y luego confirmarla. Solo la confirmación mueve el registro a la papelera y lo excluye de la búsqueda y los totales. |
| Buscar y ordenar | Buscar por nombre, categoría, plataforma y edición. Comprobar el orden alfabético y el estado sin resultados. |
| Totales globales | Filtrar a un solo producto. Los totales deben seguir incluyendo todos los registros del inventario. |
| Recuperación | Registrar productos, recargar, cerrar y volver a abrir el navegador en el mismo origen. Los registros deben recuperarse. |
| Almacenamiento restringido o lleno | Bloquear el acceso o agotar la cuota en un perfil de prueba. La interfaz debe mostrar el error y conservar el último estado confirmado. |
| JSON inválido | Introducir texto inválido en `gamestock.inventory.v2` y recargar. Debe avisar del problema y conservar el valor almacenado. |
| Varias pestañas | Abrir dos pestañas y operar sobre el mismo estado inicial. Los cambios ajenos deben reflejarse o advertirse sin sobrescritura silenciosa. |
| Reinicio y tema | Cambiar el tema y recargar. Cancelar el reinicio y luego confirmarlo. El inventario se vacía solo tras confirmar, se guarda un respaldo y se conserva el tema. |
| Diseño adaptable | Probar teléfono, tablet y computadora. Revisar la cuadrícula, los objetivos táctiles y la ausencia de desplazamiento horizontal. |
| Teclado y consola | Abrir y cancelar los diálogos con teclado, comprobar el foco y revisar la consola durante los flujos principales. |
| Texto literal | Registrar un nombre con etiquetas HTML, comprobar que se muestran literalmente y que no se insertan elementos ni se ejecuta código. |
| Incrementos rápidos | Pulsar + repetidamente y verificar que la cantidad y las unidades guardadas aumentan exactamente una vez por pulsación. |
| 1000 productos | Cargar 1000 productos ficticios en un origen de prueba. Comprobar el renderizado, buscar, ajustar la cantidad y revisar la fluidez en los dispositivos objetivo. |
| Reinicio aislado | Crear una clave ajena a GameStock, guardar un tema y confirmar el reinicio. Debe vaciarse solo el inventario activo. La clave ajena, el tema y la papelera se conservan. |

## Comprobaciones del Bloque 02

- Edge sin interfaz gráfica, en un perfil y puerto de prueba aislados. Pasaron la carga de recursos, el alta, la suma exacta, las iniciales simultáneas, la advertencia por edición sin nombre y las acciones de acumular, crear por separado y cancelar. También pasaron la entrada HTML literal, el conteo con 20 incrementos consecutivos, la cantidad manual y el rechazo de valores inválidos.
- En la misma sesión pasaron la búsqueda con totales globales, el orden tras renombrar, la eliminación con cancelación por Escape, la recuperación tras recarga, el tema, el reinicio aislado, la conservación de JSON inválido, los cambios desde dos pestañas y el rechazo de una escritura con cuota simulada. La consola no registró errores en la ejecución final.
- Se comprobó la cuadrícula a 320, 768, 1024 y 1440 px, sin desbordamiento horizontal. Con 1000 registros se comprobaron la carga, la búsqueda y el incremento. Queda pendiente evaluar la fluidez y el uso táctil en dispositivos físicos.
- En Node se comprobaron las variantes comerciales, la comparación por categoría y plataforma, las ediciones y los límites de cantidades y totales. Queda pendiente la revisión completa de aceptación, incluidos el cierre y reapertura del navegador, el bloqueo real de almacenamiento y las pruebas con otros motores.

## Casos añadidos en el Bloque 03

| Caso | Acción y resultado esperado |
| --- | --- |
| Papelera y recarga | Cancelar un borrado y luego confirmarlo. Abrir el icono del encabezado y recargar. Revisar el número de registros, atributos, hora y cantidad original. El activo y sus totales excluyen los eliminados. |
| Restauración | Restaurar un producto sin conflicto y comparar todos sus atributos, identificador y cantidad. Si existe una identidad exacta, cancelar primero y luego elegir el candidato. Un total fuera de rango conserva ambos registros. |
| Borrado permanente y vaciado | Cancelar y luego confirmar cada operación. Verificar el estado vacío y que los registros confirmados no reaparecen al recargar. |
| Retención | Preparar fechas a siete días menos un milisegundo y a siete días exactos. Iniciar u abrir la papelera y verificar que solo vence el segundo registro. |
| Deshacer reinicio | Cancelar y confirmar el reinicio. Recargar, buscar, cambiar tema, abrir papelera y deshacer. Verificar el inventario original y el consumo del respaldo. Reiniciar otra vez y crear un producto para invalidarlo. |
| Fallos de escritura | Simular cuota al reiniciar, mover, restaurar y migrar. Comprobar que el inventario se conserva sin duplicados. |
| Variantes sugeridas | Seleccionar PS5 Slim y Pro, y Xbox Series S y X. Verificar identidades independientes y que cambiar plataforma o categoría limpia la selección. Para mandos, escribir DualSense Black y White como nombres distintos. |
| Variantes personalizadas | Registrar sin variante, con una variante libre y con variante más edición especial. Probar el campo libre vacío. Confirmar que una variante escrita en el nombre aparece una sola vez. |
| Sugerencias | Probar PS5 frente a PlayStation 5, RDR2 frente a Red Dead Redemption 2, variantes en nombre y selector, y DualSence frente a DualSense. Verificar motivos, selección, cancelación y alta independiente. |
| Diferencias comerciales | Probar IV frente a V, FIFA 22 frente a 23, 1 TB frente a 2 TB, Digital frente a Disc, diferentes colores y ediciones, y un mismo nombre en distintas categorías y plataformas. |
| Compatibilidad | Sembrar inventario v1 en un origen aislado. Migrar con los mismos identificadores y cantidades, variante nula y tema existente. Recargar y comprobar que solo se migra una vez. Repetir con escritura bloqueada y JSON corrupto. |
| Pestañas | Abrir una confirmación de reinicio y modificar el inventario en otra pestaña. Rechazar la confirmación obsoleta y conservar los cambios. |
| Diseño adaptable | Probar 375, 390, 768, 820, 1024 y 1440 px con ventanas altas y bajas. Revisar foco, controles táctiles y nombres largos. |

## Resultados del Bloque 03

- En Edge automatizado con perfil y puerto aislados pasaron los flujos de alta, conteo, búsqueda, edición, HTML literal e incrementos rápidos. Pasaron el traslado a papelera, restauración directa, cancelación y acumulación ante conflicto, borrado definitivo, vaciado, retención al abrir o iniciar, reinicio y deshacer después de recargar. Se comprobó la conservación del tema y de la papelera y la invalidación del respaldo después de un alta.
- También pasaron la migración real desde v1, la recarga sin duplicados, la conservación de JSON v2 corrupto, los motivos de alias y erratas, el selector de modelos y variantes personalizadas, y el rechazo de un reinicio obsoleto entre dos pestañas. La simulación de cuota conservó el estado previo al intentar reiniciar, enviar un producto a la papelera o restaurarlo.
- Se comprobaron 375, 390, 768, 820, 1024 y 1440 px con alturas de 390 y 900 px. También se comprobó el ancho de 375 px con un nombre largo y un inventario de 1000 productos. La ejecución final no registró errores de consola.
- En pruebas de módulos pasaron los límites numéricos, el vencimiento a siete días exactos, la migración con fallo simulado, la restauración con overflow rechazado y la diferenciación de categorías, plataformas, colores, modelos, capacidades, configuraciones, ediciones y números.
- Pendientes de revisión manual: Live Server interactivo, otros motores, dispositivos físicos, fluidez táctil y el bloqueo real del almacenamiento del navegador.

## Bloque 03.1

| Caso | Acción y resultado esperado |
| --- | --- |
| Romanos y arábigos | Comparar GTA V con GTA 5, GTA IV con GTA 4, Final Fantasy VII con Final Fantasy 7 y Resident Evil IV con Resident Evil 4, en ambos sentidos. Deben sugerirse como duplicados y conservar sus nombres originales. |
| Equivalencia combinada | Comparar Grand Theft Auto V con GTA 5 y PS V con PlayStation 5. Combinar también Collector IV con Collector 4 y GOTY con Game of the Year. Cancelar y repetir para confirmar la acumulación. |
| Números y letras diferentes | Comprobar GTA IV frente a GTA V y GTA 5, Final Fantasy VII frente a VIII, FIFA 23 frente a 24, PS4 frente a PS5 y Xbox Series X frente a Xbox Series 10. Probar tokens inválidos o parte de códigos como IIII, ABCIV e IV2. Deben permanecer separados. |
| Formulario por categoría | Cambiar entre las cinco categorías. Solo Consola muestra el selector, con opciones por plataforma y una variante personalizada. Cambiar de categoría con un texto personalizado y comprobar que se oculta, deshabilita y borra. Comprobar que el campo de edición especial sigue funcionando. |
| Colores y compatibilidad | Registrar DualSense Black, White y Cosmic Red. Mantenerlos separados. Sembrar un videojuego y un mando con variantes previas en un origen aislado. Al recargar, comprobar nombre, ID, variante, cantidad, presentación y participación en las sugerencias. |
| Regresión | Comprobar altas, duplicados exactos, cantidades, búsqueda, papelera, restauración, reinicio, deshacer y guardado entre pestañas. |

En pruebas de módulos se verificaron las equivalencias en ambos sentidos, las combinaciones con iniciales, alias y ediciones, las diferencias numéricas, los falsos positivos de códigos y la conservación de campos anteriores. En Edge con perfil y origen de prueba aislados se verificaron el formulario, sus campos de edición, la limpieza al cambiar de categoría, la separación por colores, la conservación de registros v2 y la cancelación y acumulación explícita. La regresión de inventario, papelera, reinicio, persistencia, pestañas y diseño adaptable pasó sin errores de consola. Queda pendiente la revisión manual en otros motores y dispositivos físicos.

## Auditoría de lanzamiento v1.0.0

| Comprobación | Resultado |
| --- | --- |
| Subruta y recursos | Edge automatizado sirvió la aplicación desde `/GameStock/` con rutas sensibles a mayúsculas. Cargó HTML, CSS y todos los módulos con sus tipos MIME. La red de la aplicación se mantuvo en el origen de prueba, sin errores en la consola. |
| Regresión funcional y seguridad | En Edge aislado se comprobaron registro, categorías, variantes, ediciones, cantidades, búsqueda, totales, duplicados, papelera, restauración y reinicio recuperable. Se comprobaron el renderizado literal de etiquetas, la migración real v1 a v2, el rechazo de JSON inválido sin sobrescritura, los fallos simulados de cuota, los cambios desde dos pestañas y una carga de 1000 registros. |
| Reglas de comparación | Las pruebas de módulos cubrieron GTA V frente a GTA 5, GTA IV frente a GTA V, GOTY frente a Game of the Year, DualSense Black frente a DualSense White, PS5 Slim frente a PS5 Pro, alias, iniciales, erratas y variantes históricas. |
| Accesibilidad y adaptación | Simulación en Edge a 375, 390, 768, 820, 1024 y 1440 px, con alturas de 390 y 900 px. Se midieron controles táctiles, ausencia de desbordamiento para variantes y nombres largos, contraste de campos y texto en ambos temas y devolución del foco tras Escape. |
| Archivos e historial local | La búsqueda de patrones y revisión de archivos no encontró credenciales, inventario real ni información confidencial en el contenido o mensajes del historial accesible localmente. Se identificó un correo de proveedor personal en los metadatos del commit histórico. La publicación queda detenida hasta que el propietario resuelva ese hallazgo. |
| Validaciones posteriores | Pendientes el despliegue real, el certificado y la redirección HTTPS de Pages, los dispositivos físicos y otros motores de navegador. |

## v1.1.0 — Exportación a Excel

| Caso | Resultado comprobado |
| --- | --- |
| XLSX, tipos y presentación | Se abrió el ZIP con un lector independiente y se analizaron los XML. Una hoja Inventario, diez encabezados en orden exacto, anchos, filtro, encabezado fijo, blancos, stock numérico y fila TOTAL diferenciada. |
| Datos ficticios y búsqueda activa | Con cinco productos y búsqueda que muestra uno, el XLSX incluye los cinco, conserva dos filas con stock cero y excluye el registro de la papelera. Los valores suman 1079. |
| Descripciones | Orden alfabético, variante y plataforma sin repetir, color en el nombre, edición con y sin nombre, texto largo, acentos, emoji y caracteres XML. |
| Texto con apariencia de fórmula | El valor que empieza por =HYPERLINK se leyó como texto literal; la hoja carece de celdas de fórmula. |
| Lectura y persistencia | La aplicación de v1.0.0 y v1.1.0 se cargaron con el mismo almacenamiento simulado y datos ficticios. Se comparó la lista completa de pares clave y valor antes y después de abrir, descargar dos veces, invocar Compartir y recargar. Cero escrituras y valores idénticos, incluida una entrada histórica, la papelera, las preferencias y una clave ajena. |
| Reinicio y errores | Se conservó byte por byte el respaldo de un reinicio con inventario activo vacío. El botón informó del inventario vacío y de un almacenamiento inválido sin generar descargas ni escribir. Los módulos existentes pasaron comprobaciones de conteo, búsqueda, duplicados, papelera y deshacer reinicio. |
| Dispositivo | Descarga y Compartir se simularon en Node. Pendiente verificar la descarga y Guardar en Archivos en Brave para iPad físico y abrir el ejemplo en Microsoft Excel. |
