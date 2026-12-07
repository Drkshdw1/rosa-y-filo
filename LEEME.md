# Rosa y Filo · 1.0.3

Implementación no oficial en español de Thirsty Sword Lesbians para Foundry VTT 14. ID: `tsl-rosa`. No requiere módulos externos.

## Instalación y actualización

En Foundry, abre Sistemas de juego → Instalar sistema y pega el manifiesto (disponible tras publicar la release):

https://github.com/Drkshdw1/rosa-y-filo/releases/latest/download/system.json

En The Forge, utiliza Import Wizard con el ZIP y comprueba el ID del sistema. En instalación local manual, con el servidor parado, extrae `tsl-rosa` en `Data/systems` y reinicia. Antes de actualizar, guarda una copia de los mundos y del paquete anterior. La versión 1.0.3 no modifica las mecánicas ni el esquema de datos respecto a 1.0.2.

## Personajes

Crea un actor protagonista, abre Arquetipo → Elegir arquetipo y sigue la creación guiada. Puedes elegir entre nueve arquetipos. Edita identidad, pronombres, atributos y vínculos. Para un PNJ selecciona Personaje no jugador (PNJ) al crear el actor.

En Retrato puedes cambiar la imagen y ajustar su encuadre antes de guardar. Los corazones de Condiciones conmutan penalizaciones; los de Vínculos representan el contador correspondiente. Los arañazos reflejan la fiereza de La Bestia.

## Movimientos y avances

Pulsa el nombre de un movimiento para tirar. Si admite varios atributos, selecciona uno en la ventana emergente. Consulta Influir con un hilo en Vínculos. Las decisiones narrativas y los efectos no automatizados se resuelven en mesa.

Pulsa Gastar PX para seleccionar y confirmar un avance. Los movimientos aprendidos aparecen en Movimientos. El cambio de arquetipo se desbloquea tras cinco avances; permite conservar un movimiento transferible y completar la creación del nuevo arquetipo. El historial conserva ambos arcos.

## Compendios

Abre Arquetipos ilustrados, Movimientos, Manual de jugadores o Pantalla de GM. Puedes mostrar páginas a los jugadores o importar una copia al mundo para editarla. Las copias no reciben actualizaciones. La pantalla de GM está configurada para dirección y asistentes; comprueba los permisos con una cuenta de jugador. No guardes secretos en los archivos distribuidos.

## Desarrollo y pruebas

Ejecuta `node test.mjs` desde la carpeta del sistema. Para reconstruir los compendios en una copia de desarrollo sin `packs`, usa `node tools/packs.mjs` con classic-level instalado; para verificarlos, `node tools/packs.mjs --verify`. Los usuarios no necesitan instalar dependencias. La instalación remota y la validación en Foundry 14 deben comprobarse en el cliente real.

Reporta errores en https://github.com/Drkshdw1/rosa-y-filo/issues indicando versión y pasos para reproducirlos.

# Licencias y créditos

This work uses material from the Thirsty Sword Lesbians roleplaying game (found at https://swordlesbians.com), designed by April Kit Walsh and published by Evil Hat Productions, LLC, pursuant to the open license available at https://poweredbylesbians.com.

- Código propio de Rosa y Filo: MIT (véase LICENSE). Esta licencia no se extiende a material de terceros ni a los textos de reglas incorporados al código.
- Textos de reglas originales utilizados, traducciones, resúmenes y adaptaciones, incluso cuando estén integrados en archivos de código, compendios o láminas: CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0/legalcode.es. Licencia original: https://poweredbylesbians.com/license/. Se han traducido y adaptado al español para Foundry VTT con asistencia de IA.
- Ilustraciones: generadas mediante IA para este proyecto, según su autor. No se incluyen deliberadamente ilustraciones originales del manual. No se reivindican derechos exclusivos sobre material generado por IA que no esté protegido; cualquier derecho de terceros permanece intacto. MIT no se aplica a estas ilustraciones.
- Proyecto independiente y no oficial; sin afiliación ni respaldo de Evil Hat Productions o April Kit Walsh.
