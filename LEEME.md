# Rosa y Filo · 1.0.2

## Crear un PNJ

En Actores, pulsa Crear actor y selecciona Personaje no jugador (PNJ). Ponle nombre y abre la ficha para editar el retrato, las condiciones y sus notas.

## Compendios de la primera edición

Abre Arquetipos ilustrados, elige un diario y muestra su página de imagen a los jugadores. Puedes importar el diario al mundo. Los archivos WebP están en handouts, organizados por arquetipo y orden de lectura. El compendio Movimientos contiene un diario con índice por movimiento.

## Avances en la ficha

Pulsa Gastar PX, selecciona una opción y confirma. Los movimientos aprendidos aparecen en Movimientos, con botón de tirada si corresponde. El avance de cualquier arquetipo también permite elegir un movimiento propio. El cambio de arquetipo se desbloquea tras cinco avances. Puedes conservar un movimiento transferible de tu arquetipo actual y completar la creación del nuevo. El historial conserva ambos arcos. Las notas de movimientos externos escritas en versiones anteriores siguen siendo editables.

Reglas de referencia: https://poweredbylesbians.com/srd/core-rules/

En Arquetipo → Elegir arquetipo puedes hojear los nueve playbooks ilustrados. La ficha usa el retrato de tu arquetipo hasta que elijas uno propio. Los pronombres se escriben libremente en la cabecera. Los nueve arquetipos tienen creación guiada, movimientos, vínculos y avances. Los apartados de versiones anteriores describen su estado en aquel momento.

Edición independiente en castellano para Foundry VTT 14. Se instala como sistema propio y funciona sin módulos externos.

## Instalación

En The Forge abre Import Wizard, selecciona el ZIP y comprueba que detecta un sistema con ID tsl-rosa. Importa y crea un mundo con Rosa y Filo · ES. Si tienes Foundry local, con el servidor parado extrae la carpeta tsl-rosa en Data/systems y reinicia.

## Actualizar desde 0.2

Conserva una copia del mundo y del ZIP anterior. Cierra el mundo, importa este ZIP reemplazando el mismo sistema tsl-rosa y vuelve a cargar. Los datos antiguos mantienen sus claves. Las fichas con arquetipo ya elegido omiten el asistente. Si una Bestia antigua estaba transformada con fiereza 4, aparecerá pendiente porque 0.2 no guardaba ese estado. Resolvedlo en mesa. El historial de avances empieza vacío.

## Prueba

Crea una protagonista nueva, elige La Bestia y selecciona base II, Corazón y Espíritu. Marca Feroz y Rastreadora y completa. Debes ver 1/1/0/0/1, fiereza 1 y Calar con Corazón disponible. Completa identidad y vínculos. Sube a 4, tira Transformarse y recarga. Baja a 0 para suspender los movimientos y vuelve a 1 para recuperarlos. En Avances prueba a subir un atributo con 5 PX o con 3 en partida única. Comprueba por separado tu ficha anterior.

La compra de avances descuenta PX y registra la categoría. Los aumentos de atributo se aplican automáticamente. Tras comprar un movimiento, márcalo en Arquetipo o anótalo como externo. Al registrar el cambio de arquetipo selecciona el destino a mano. El historial corresponde a La Bestia. La Pícara sigue parcial. PX ganados, hilos, decisiones narrativas y efectos se aplican a mano. La creación guiada se aplica al elegir La Bestia como primer arquetipo. El cambio desde La Pícara conserva atributos. Simulación con node test.mjs, pendiente de validar en Foundry V14.

## Créditos

This work uses material from the Thirsty Sword Lesbians roleplaying game (found at https://swordlesbians.com), designed by April Kit Walsh and published by Evil Hat Productions, LLC, pursuant to the open license available at https://poweredbylesbians.com. Textos de reglas traducidos, resumidos y adaptados bajo CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/. Adaptación no oficial. Referencias https://poweredbylesbians.com/srd/playbooks/beast/ y https://evilhat.com/product/thirsty-sword-lesbians/.

## Compendios 0.4.0

Puedes actualizar directamente desde 0.2 o 0.3 con el mismo procedimiento. Incluye la ficha de 0.3 sin modificaciones. Con el mundo reiniciado, abre Compendios y busca Manual de jugadores o Pantalla de GM. Cada paquete contiene un diario del mismo nombre. Ábrelo y usa el índice de páginas. No hace falta importar los diarios al mundo. Si quieres anotar algo, crea una copia en el mundo y revisa los permisos de esa copia. La copia no recibe actualizaciones.

Como GM comprueba que aparecen ambos diarios y que puedes abrir su última página. Con una cuenta de jugador comprueba que puedes leer el manual y que la pantalla queda oculta. La configuración permite la pantalla a dirección y asistentes. No guardes secretos en los archivos del sistema distribuido. Si faltan paquetes, comprueba la versión instalada, reinicia el mundo y revisa los filtros de Compendios.

Fuentes editables en tools/content.mjs. Para reconstruir en una copia de desarrollo sin la carpeta packs, ejecuta node tools/packs.mjs con classic-level instalado. Para verificar usa node tools/packs.mjs --verify en una copia. Foundry utiliza los paquetes precompilados y no requiere instalar dependencias.

## 0.5.0 · Ficha ilustrada

Abre una protagonista y pulsa Retrato. Elige Cambiar imagen, selecciona el archivo en Foundry y ajusta encuadre con arrastre, zoom o los controles de posición. Pulsa Guardar encuadre. Cancelar descarta la edición. Restaurar ilustración y Guardar devuelve el retrato del actor al icono genérico y la ficha de La Bestia vuelve a mostrar a Vesper. El sistema guarda el encuadre por actor. Editar requiere propiedad sobre el actor y el selector usa los permisos de archivos de Foundry.

Los corazones en Condiciones conmutan las penalizaciones, los corazones de Vínculos representan el contador junto a ellos, y los arañazos reflejan la fiereza. Arte original generado para el mood board de Rosa y Filo y adaptado como recursos de la ficha. Comprobaciones de retrato y reglas mediante node test.mjs. Verificación pendiente en el cliente V14.

## 0.6.0 · Movimientos y arquetipos

Pulsa el nombre del movimiento en Movimientos. Si hay varias opciones se abre una ventana con los atributos válidos y sus valores. Pulsa uno para tirar o cancela para conservar el ajuste pendiente. Los movimientos con un atributo se resuelven al pulsarlos.

En un PJ nuevo, pulsa Elegir arquetipo, consulta los disponibles y confirma tu elección. Para cambiar el arquetipo asignado, el GM abre la pestaña Arquetipo de ese PJ y pulsa Cambiar de arquetipo. La selección de dones sigue en la ficha. Influir con un hilo se consulta en Vínculos. El cierre de sesión puede consultarse en los compendios.
