# Misión SEK · Contrarreloj — Escaperoom Virtual

Escape room educativo de ciberseguridad en HTML5 + [PixiJS v8](https://pixijs.com), con estética de RPG Maker MZ. Todo el arte (tiles, personajes y animaciones a 48 px) se genera por código: no hay imágenes externas.

## Identidad visual SEK

La estética sigue a [sek.io](https://sek.io): fondo casi negro `#0a0a0a`, tarjetas grafito `#171717`/`#262626`, bordes blancos al 10 % y verde SEK `#00e77c` (más `#64ff7c` para realces), con etiquetas monoespaciadas en mayúsculas.

- `src/theme.js`: tokens de color (`SEK`).
- `src/escape/logo.js`: isotipo de SEK rasterizado a pixel art desde la geometría del SVG oficial (arco, esfera y base). En la portada aparece formado por partículas, como en el sitio.
- `src/escape/palette.js`: remapeo automático de todo el pixel art a la paleta SEK (grafito y negro, con luces verdes).

## Historia (15 minutos, 3 actos, 3 salas)

**Acto I · Llegada (Recepción).** Es tu primer día en SEK. Un "técnico de impresoras" pide que lo dejes pasar: revisa su credencial, compáralo con el sistema de visitas y los proveedores autorizados, y frena el *tailgating*. En la sala de espera hay un USB tentador ("SUELDOS 2025"): no lo conectes (*baiting*).

**Acto II · El brote (Oficina y sala de servidores).** Un ransomware se activa.
- Desbloquea el PC de Pedro: el PIN es su cumpleaños (pizarra, calendario y foto) y además tiene **MFA real**, con un código de 6 dígitos que cambia cada 30 segundos en su teléfono.
- Encuentra el correo que inició el ataque revisando sus **encabezados** (SPF, Reply-To, hora de apertura) y documenta todas las señales de phishing.
- Consigue la tarjeta de TI, entra a la sala de servidores y lee el **SIEM**: aparece un tercer equipo desconocido, identificado solo por su MAC.

**Acto III · Contraataque (Gerencia).**
- El gerente está en una videollamada con un **deepfake** del gerente general que le pide una transferencia urgente: detén el fraude.
- Descifra la combinación de la caja fuerte (**cifrado César**) para obtener la cuenta de emergencia *break-glass*.
- La MAC de la laptop de Gerencia coincide con la del SIEM: en el switch, desconecta **solo** los 3 equipos infectados, cruzando las MAC porque el diagrama tiene una mancha de café.
- **Verifica el hash** de los respaldos antes de restaurar (el de las 08:00 fue alterado) y envía un **informe al SOC** con 5 campos.

Cada error resta tiempo. Al final recibes un rango de S a C, un resumen de 10 lecciones y tu partida queda en los récords.

**Estilo Zelda:** las misiones (principales y secundarias) se descubren al explorar y hablar; sus títulos no revelan la solución. Con **Tab / I** se abre la mochila y el diario de misiones; con **H**, una pista. Al conseguir un objeto, el agente lo levanta con fanfarria. En la sala de servidores (donde Pablo Videla trabaja sentado en su puesto), la consola del SIEM te lleva a **"La red por dentro"**, un minijuego de acción con corazones: movimiento libre en 8 direcciones, tajo antivirus en arco, esquive con invulnerabilidad (Shift/K) y escaneo manteniendo E. Hay tres tipos de malware (gusano que persigue, troyano que embiste tras avisar y virus que dispara paquetes); al escanear un nodo llegan refuerzos y, con los 3 nodos, se abre el portal de salida.

**Música dinámica:** el secuenciador de `src/music.js` agrega o quita capas (pad, bajo, arpegio, percusión, sirena, tensión) según el acto, la alarma, el minijuego y el tiempo restante; se atenúa en los diálogos. Cada personaje tiene su propia "voz" pixel.

**Personajes:** la agente (tú), Luis (guardia), Marco (falso técnico), Camila (compañera), Joaquín (gerente), el deepfake de Carlos Méndez y la Directora Paz (epílogo).

**Controles:** WASD o flechas para moverte libremente (sin casillas, con colisiones al estilo RPG Maker), también en diagonal. Al ponerte frente a algo interactuable aparece "!" con su nombre (Shift para correr) · E o Espacio para interactuar · Tab/I mochila y misiones · H pista · Esc pausa.
- **Control (gamepad):** stick o cruceta para moverte, A interactuar, B volver, X escanear, Y pista, LB/RB correr o esquivar, Select mochila y Start pausa.
- **Celular y tablet:** joystick flotante de 8 direcciones y botones grandes; aviso para girar el teléfono y pantalla completa horizontal en Android.

**Idiomas:** español, inglés y portugués (Brasil), elegibles en el selector de la portada o en Opciones. Los textos viven junto al código con `L("español", "English", "português")` (`src/i18n.js`) y el guion en `story.es.js`, `story.en.js` y `story.pt.js`.

**Escenas animadas:** la llegada al edificio SEK, el brote del ransomware en la oficina, la red restaurada al ganar y la red secuestrada si se acaba el tiempo (`cutscenes.js`); se saltan con Espacio o un toque.

**Guardado automático:** la partida se guarda al cambiar de sala, completar misiones, conseguir objetos, cada 20 segundos y al cerrar o recargar la página. La portada muestra **Continuar** si hay una partida guardada.

**Opciones** (portada y pausa): volumen general, música y efectos, velocidad del texto, modo de correr, controles táctiles y pantalla completa. Se guardan en el navegador.

## Ejecutar

```bash
npm install
npm run dev      # desarrollo
npm run build    # versión estática en dist/
```

## Estructura (`src/escape/`)

| Archivo | Contenido |
| --- | --- |
| `story.es.js`, `story.en.js` | Guion en español e inglés: objetivos, pistas, correos, SIEM, respaldos, informe y lecciones |
| `maps.js` | Las 3 salas: tiles, muebles (con orientación: de frente, de espalda y de lado), alfombras, NPCs y salidas |
| `EscapeScene.js` | Exploración, transiciones, inventario, temporizador y lógica de cada puzle |
| `widgets.js` | Puzles interactivos: teclado/MFA, correo, lista de verificación, switch, respaldos, César, videollamada, informe |
| `closeups.js` | Vistas en primer plano de documentos y pantallas |
| `chars.js` | Personajes chibi 48×48 con 4 direcciones y 3 cuadros de caminata |
| `art.js`, `art2.js`, `pixel.js` | Pixel art procedural y animaciones |
| `ui.js` | Ventanas, diálogos y menús estilo RPG Maker |
| `cutscenes.js` | Escenas animadas (llegada, brote y victoria) |
| `touchpad.js` | Joystick y botones táctiles |
| `dungeon.js` | Minijuego de acción "La red por dentro" |
