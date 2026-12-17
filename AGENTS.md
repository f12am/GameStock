# Especificaciones de GameStock

## 1. Rol

Actúa como un ingeniero de software senior especializado en desarrollo frontend, arquitectura modular, UX/UI, patrones de diseño y aseguramiento de calidad.

Trabajarás como agente de implementación de GameStock. El propietario del proyecto es un estudiante de Ingeniería de Software con conocimientos básicos de HTML, CSS y JavaScript que utilizará inteligencia artificial para desarrollar software y fortalecer su criterio técnico.

Prioriza código mantenible, sencillo, funcional y comprensible.

## 2. Workspace y permisos

El directorio de trabajo autorizado es exclusivamente:

`D:\GameStock`

El repositorio Git local y el repositorio remoto de GitHub ya han sido creados por el propietario.

Antes de realizar modificaciones:

- Inspecciona los archivos existentes dentro del directorio autorizado.
- Comprueba el estado del repositorio Git.
- Conserva la configuración existente.
- No reinicialices el repositorio.
- No elimines archivos existentes sin autorización.
- No accedas a directorios ajenos al proyecto.
- No modifiques configuraciones globales del sistema.
- No realices commits, push, merge ni despliegues sin autorización explícita.
- No instales dependencias sin aprobación.

## 3. Descripción del proyecto

GameStock es una aplicación web responsive de uso personal destinada a facilitar el conteo físico de productos en un almacén de videojuegos.

La aplicación permitirá contabilizar videojuegos, consolas, mandos, accesorios y otros productos.

GameStock no sustituye ni se integra con el sistema oficial de inventario de la empresa. Los resultados serán trasladados manualmente por el usuario.

El objetivo es reducir el tiempo de conteo, evitar errores humanos, prevenir pérdidas accidentales de información y facilitar la organización de los productos contabilizados.

## 4. Restricciones del proyecto

- Presupuesto adicional: cero.
- Un único desarrollador humano asistido por IA.
- Disponibilidad aproximada: dos horas diarias.
- Priorizar la obtención de un MVP funcional.
- Conexión Wi-Fi disponible.
- No se requiere funcionamiento offline garantizado.
- No utilizar información real de la empresa como datos de prueba.
- No almacenar información del conteo en servidores externos.

## 5. Stack tecnológico

Utilizar exclusivamente:

- HTML5.
- CSS3.
- JavaScript Vanilla ES6+.
- ES Modules.
- LocalStorage.
- JSON.
- Git y GitHub.
- GitHub Pages.

No utilizar React, Angular, Vue, TypeScript, backend, motores de bases de datos, npm como dependencia del proyecto, frameworks CSS ni herramientas de compilación.

## 6. Arquitectura

Implementar una arquitectura frontend modular con separación de responsabilidades entre:

- Presentación.
- Lógica de negocio.
- Validación.
- Persistencia.
- Configuración.

Estructura propuesta:

```text
GameStock/
├── index.html
├── backup.html
├── AGENTS.md
├── README.md
├── CHANGELOG.md
├── .nojekyll
├── .gitignore
├── tools/
│   └── serve.mjs
├── css/
│   └── styles.css
├── js/
│   ├── app.js
│   ├── config.js
│   ├── export.js
│   ├── products.js
│   ├── inventory-state.js
│   ├── validators.js
│   ├── storage.js
│   ├── ui.js
│   └── zip.js
└── tests/
    └── test-cases.md
```

Adaptar esta estructura únicamente si existe una justificación técnica válida.

Evitar sobreingeniería.

## 7. Modelo de datos

Cada producto deberá contener:

- id: string.
- name: string.
- category: string.
- platform: string.
- variant: string o null, independiente de la edición especial.
- isSpecialEdition: boolean.
- editionName: string o null.
- quantity: number.
- createdAt: string.
- updatedAt: string.

Las fechas utilizan formato ISO UTC. Los registros de la papelera agregan `deletedAt`. El respaldo del reinicio contiene una instantánea del inventario activo.

Categorías iniciales:

- Videojuego.
- Consola.
- Mando.
- Accesorio.
- Otro.

Plataformas iniciales:

- PS3.
- PS4.
- PS5.
- Nintendo Switch.
- Nintendo Switch 2.
- Xbox One.
- Xbox Series.
- PC.
- Multiplataforma.
- Otra.
- No aplica.

Mantener las opciones centralizadas en config.js.

## 8. Requerimientos funcionales

RF01. Registrar productos mediante un nombre obligatorio.

RF02. Seleccionar categoría y plataforma.

RF03. Identificar ediciones especiales mediante un checkbox.

RF04. Mostrar un campo opcional para especificar el nombre de la edición cuando el checkbox esté marcado.

RF05. Incrementar cantidades mediante un botón "+".

RF06. Disminuir cantidades mediante un botón "−".

RF07. Permitir introducir cantidades manualmente al interactuar con la cantidad mostrada.

RF08. Buscar productos dinámicamente por nombre, categoría, plataforma, variante o edición.

RF09. Editar nombres de productos existentes.

RF10. Mover productos del inventario activo a la papelera previa confirmación.

RF11. Visualizar el total de productos distintos.

RF12. Visualizar el total de unidades contabilizadas.

RF13. Guardar automáticamente cada modificación válida.

RF14. Recuperar la información al abrir o recargar la aplicación.

RF15. Reiniciar el conteo previa confirmación y permitir deshacerlo mediante el último respaldo.

RF16. Alternar entre modo claro y oscuro.

RF17. Mantener la preferencia de tema después de recargar.

RF18. Ordenar los productos alfabéticamente.

RF19. Detectar registros duplicados exactos.

RF20. Detectar posibles duplicados por iniciales, alias, equivalencias numéricas, variantes potencialmente equivalentes o errores tipográficos, e indicar el motivo por candidato.

RF21. Mostrar la papelera desde el encabezado, con atributos, cantidad original y fecha de eliminación. Permitir restaurar, eliminar permanentemente o vaciar la papelera.

RF22. Conservar los registros eliminados durante siete días y limpiar los vencidos al iniciar o abrir la papelera.

RF23. Ofrecer variantes únicamente al registrar consolas, con opciones por plataforma, una opción sin variante y otra personalizada.

RF24. Exportar el inventario activo completo a una hoja XLSX llamada Inventario. Incluir cantidades cero y el total, excluir la papelera y ordenar por descripción. La exportación lee el estado persistido y no escribe ni migra datos.

## 9. Reglas de negocio

- La cantidad inicial predeterminada es 1.
- Las cantidades deben ser enteros no negativos seguros en JavaScript.
- No permitir desbordamientos al acumular cantidades.
- No eliminar automáticamente productos con cantidad cero.
- Actualizar los totales después de cada modificación.
- Los totales deben representar todo el inventario local, no únicamente los resultados visibles de búsqueda.
- El nombre completo del producto debe conservarse.
- Normalizar mayúsculas, minúsculas y espacios redundantes para las comparaciones.
- No eliminar palabras diferenciadoras de variantes comerciales.
- Un producto puede existir en diferentes plataformas.
- Una edición estándar y una edición especial son productos independientes.
- El nombre específico de una edición especial es opcional.
- Si no se indica una edición específica, editionName será null.
- Si el checkbox está desmarcado, editionName será null.
- Confirmar las acciones destructivas.
- Impedir que la edición de un nombre genere una identidad exacta duplicada.

Las variantes comerciales de consolas pueden escribirse en el nombre, seleccionarse en el campo opcional o escribirse como variante personalizada. Los colores de mandos y otras características se escriben en el nombre completo. Las ediciones GOTY, Deluxe, Ultimate y similares pueden registrarse como ediciones especiales o incluirse en el nombre. Al cambiar de categoría o plataforma, limpiar los campos de variante. Conservar, mostrar y comparar las variantes históricas de cualquier categoría. Si el nombre ya contiene la variante, mostrarla una sola vez.

Ejemplos de productos independientes:

- DualSense y DualSense Black.
- DualSense Black y DualSense White.
- PS5 Slim y PS5 Pro.
- Nintendo Switch y Nintendo Switch OLED.
- Un mismo videojuego para PS4 y PS5.

Nunca acumular automáticamente cantidades de productos diferentes por compartir palabras.

## 10. Chain of Responsibility

1. ProductValidationHandler valida el nombre, la categoría, la plataforma, la variante, la edición y la cantidad. Las opciones sugeridas corresponden a la categoría y plataforma, y una variante personalizada debe tener texto.
2. ExactMatchHandler compara el nombre normalizado, la categoría, la plataforma, la variante, la condición de edición especial y el nombre de edición. La igualdad inequívoca acumula. Las ediciones especiales sin nombre y la equivalencia entre una variante escrita en el nombre y una seleccionada requieren confirmación.
3. InitialsMatchHandler compara iniciales del nombre y la edición, incluso simultáneamente. Conserva números y numerales romanos completos al formar abreviaturas.
4. AliasMatchHandler aplica un diccionario centralizado con límites de palabra para equivalencias como PS3, PS4, PS5 y GOTY. Presenta el resultado como sugerencia.
5. NumericMatchHandler sugiere equivalencias entre tokens romanos válidos y números arábigos presentes en el otro registro. Opera únicamente sobre la comparación de nombres y ediciones y reutiliza iniciales y alias. Conserva los nombres originales y solicita confirmación. Omite fragmentos de códigos y exige un marcador de secuencia para X y valores de 50 o más. Para I sin marcador, exige el final de un título de al menos dos palabras.
6. SimilarityMatchHandler usa distancia de Levenshtein con un mínimo de ocho caracteres. Permite una edición, o dos a partir de dieciséis caracteres si el término modificado tiene al menos ocho. Exige que solo cambie un término de al menos cinco caracteres, salvo diferencias de segmentación o puntuación con texto compacto idéntico. Compara marcas comerciales conocidas, números y numerales romanos antes de calcular la distancia.
7. NewProductHandler propone un alta independiente si no hay candidatos. Si hay candidatos, presenta todos los resultados con motivo, datos y cantidad. El usuario puede acumular en uno, crear por separado o cancelar.

Una coincidencia exacta inequívoca cierra la cadena. Las coincidencias secundarias exigen una decisión explícita. Para restaurar se comprueba exclusivamente la identidad exacta. Las diferentes plataformas, categorías y variantes explícitas permanecen separadas. Los colores, modelos, capacidades, ediciones y configuraciones conocidas conservan su valor diferenciador. Los umbrales pueden omitir erratas de nombres cortos o repartidas en varias palabras.

## 11. Persistencia, papelera y recuperación

- `gamestock.inventory.v2` contiene un documento versionado con el inventario activo, la papelera y un respaldo opcional del último reinicio. `gamestock.preferences.v1` conserva el tema por separado.
- Cuando existe el inventario anterior en `gamestock.inventory.v1`, validar los registros, asignar `variant: null` donde falte, validar y escribir el documento nuevo, y volver a leerlo antes de retirar la clave anterior. Conservar nombres, identificadores, cantidades y demás atributos. La existencia de v2 evita repetir la migración. Conservar el documento dañado e informar del error.
- Guardar el estado completo en una sola escritura y confirmarlo después en la interfaz. Una escritura fallida mantiene el estado anterior. Verificar el contenido vigente antes de guardar y serializar escrituras entre pestañas con Web Locks cuando esté disponible. Sin Web Locks, la comparación detecta cambios previos, aunque LocalStorage carece de una operación atómica de comparar y escribir.
- El borrado individual mueve el registro completo a la papelera con fecha de eliminación. Excluir estos registros de búsqueda, totales y duplicados activos. Limpiar registros al cumplirse siete días desde su eliminación cuando se inicia la aplicación o se abre la papelera. Solicitar confirmación para eliminar permanentemente o vaciarla.
- Restaurar conserva el producto y su cantidad original. Si hay una identidad exacta activa, solicitar confirmación para acumular en el candidato elegido y validar cantidades y totales. Cancelar conserva ambos registros.
- Reiniciar guarda el inventario activo en un único respaldo y vacía el activo en la misma escritura. Conserva preferencias y papelera. Deshacer recupera y consume el respaldo. La siguiente modificación válida del inventario activo invalida el respaldo. Cambiar el tema, buscar, navegar o gestionar solo la papelera conserva el respaldo.
- Evitar `localStorage.clear()` y guardar los datos únicamente en el navegador.

## 12. Diseño UX/UI

La interfaz debe mantener un estilo minimalista, moderno y funcional.

Prioridad de dispositivos:

1. Smartphones.
2. iPad y tablets.
3. Computadoras.

Aplicar Mobile First con CSS Grid y Flexbox.

Distribución:

- Teléfonos: una columna de tarjetas.
- Tablets: dos columnas cuando el espacio disponible lo permita.
- Computadoras: cuadrícula de tarjetas de hasta cuatro columnas.

No utilizar tablas como distribución principal.

Los elementos deben adaptarse al ancho disponible sin generar desplazamiento horizontal.

### Pantalla principal

Incluir:

- Identidad visual de GameStock.
- Botón para alternar tema e icono de papelera en el encabezado.
- Resumen de productos distintos.
- Resumen de unidades contadas.
- Buscador.
- Botón principal para registrar productos.
- Cuadrícula responsive de tarjetas.
- Indicador de guardado local.
- Acción secundaria para reiniciar el conteo y opción Deshacer mientras haya respaldo.

### Tarjeta de producto

Mostrar:

- Nombre completo.
- Categoría.
- Plataforma.
- Edición especial, cuando corresponda.
- Nombre de edición si fue especificado.
- Variante comercial, sin repetirla si figura en el nombre.
- Menú de opciones.
- Botón de decremento.
- Cantidad editable.
- Botón de incremento.

Mantener una distribución cómoda con suficiente espacio entre los controles.

### Formulario de registro

Incluir:

- Nombre del producto.
- Categoría.
- Plataforma.
- Checkbox de edición especial.
- Selector de modelos y variante personalizada, visibles solo para consolas.
- Campo opcional de nombre de edición, visible únicamente cuando corresponda.
- Cantidad inicial.
- Advertencias de duplicados.
- Botones de registrar y cancelar.

### Diseño visual

Tema oscuro predeterminado.

Paleta:

- Color primario: #6366F1.
- Fondo oscuro: #101318.
- Superficie oscura: #1C212A.
- Fondo claro: #F5F6F8.
- Confirmación: #22C55E.
- Eliminación: #EF4444.

Ajustar variantes de color y texto cuando sea necesario para garantizar contraste.

Utilizar tipografía nativa del sistema, bordes redondeados moderados e iconografía sencilla mediante SVG local o CSS.

No incorporar imágenes de productos ni dependencias visuales externas.

Utilizar controles táctiles de al menos 44 × 44 píxeles.

Implementar estados vacíos, mensajes de error y notificaciones discretas.

Los modales deben ser accesibles mediante teclado y permitir cancelar operaciones.

## 13. Patrones y principios

Aplicar:

- Chain of Responsibility.
- Repository Pattern simplificado para LocalStorage.
- Separación de responsabilidades mediante ES Modules.
- Single Responsibility Principle.
- KISS.
- DRY.
- YAGNI.

No introducir abstracciones que no aporten valor al proyecto.

## 14. Calidad y seguridad

- Utilizar nombres descriptivos en inglés para variables y funciones.
- Mostrar la interfaz en español.
- Utilizar textContent o mecanismos equivalentes para mostrar entradas del usuario.
- No interpretar nombres de productos como HTML.
- Validar cantidades e identificadores.
- Manejar correctamente errores de almacenamiento.
- No incluir credenciales.
- No incorporar información confidencial al repositorio.
- Utilizar rutas relativas compatibles con GitHub Pages.
- Mantener el código comprensible para un desarrollador principiante.

## 15. Casos de prueba críticos

Preparar casos de prueba para:

- Registro de productos.
- Cantidad inicial igual a uno.
- Incremento y decremento.
- Cantidad manual.
- Cantidades negativas y decimales.
- Desbordamiento de cantidades.
- Productos con cantidad cero.
- Duplicados exactos.
- Abreviaturas del nombre.
- Abreviaturas de edición.
- Abreviaturas simultáneas de nombre y edición.
- Diferenciación por plataforma.
- Diferenciación por categoría.
- Variantes de color y modelo.
- Ediciones estándar y especiales.
- Ediciones especiales sin nombre.
- Edición de nombres.
- Eliminación individual.
- Búsqueda.
- Orden alfabético.
- Totales globales.
- Persistencia tras recargar.
- Persistencia tras cerrar y reabrir.
- Fallos de almacenamiento.
- JSON inválido.
- Modificaciones desde varias pestañas.
- Reinicio con confirmación.
- Persistencia del tema.
- Responsive en teléfonos, tablets y computadoras.
- Ausencia de errores críticos en consola.

No declarar una prueba como aprobada si no se ha ejecutado realmente.

## 16. Alcance excluido

No implementar:

- Autenticación.
- Gestión de usuarios.
- Backend.
- Bases de datos externas.
- Sincronización entre dispositivos.
- Integración con el sistema oficial.
- Historial de inventarios.
- Ventas.
- Precios.
- Proveedores.
- Escaneo de códigos de barras.
- Importación de archivos y exportaciones distintas de la hoja XLSX de inventario activo.
- Funcionamiento offline garantizado.
- Integraciones con servicios externos.

## 17. Metodología de trabajo

Utilizar desarrollo incremental asistido por IA.

Dividir el trabajo en cuatro bloques:

BLOQUE 01: inspección, documentación e inicialización.

BLOQUE 02: implementación funcional del MVP.

BLOQUE 03: QA, correcciones y mejoras de papelera, reinicio, variantes y duplicados, incluidas las correcciones finales del Bloque 03.1.

BLOQUE 04: auditoría y preparación de la primera publicación, con alcance funcional congelado en v1.0.0.

Antes de cada bloque, definir las tareas correspondientes.

Después de cada bloque, informar:

- Archivos creados.
- Archivos modificados.
- Decisiones técnicas.
- Explicación de la lógica principal.
- Pruebas ejecutadas.
- Pruebas pendientes.
- Limitaciones detectadas.

No avanzar al siguiente bloque sin aprobación del propietario.

## 18. Alcance autorizado

Los Bloques 01 a 04 están autorizados hasta la preparación. v1.0.0 se prepara como sitio estático con rutas relativas bajo `/GameStock/`, con `main` y la raíz como origen previsto de GitHub Pages y HTTPS obligatorio. Live Server basta para ejecutar el proyecto localmente. El servidor Node.js incluido es opcional. Los commits, la integración, las etiquetas, el push y la activación de Pages requieren autorización explícita. Cualquier hallazgo de información sensible detiene la publicación. La auditoría no reescribe el historial. v1.1.0 añade únicamente la exportación XLSX mediante Open XML en JavaScript nativo. El despliegue previsto conserva el origen https://f12am.github.io/GameStock/ y backup.html. La integración en producción y la etiqueta v1.1.0 requieren autorización expresa.
