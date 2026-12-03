# IRONSHIFT ARENA: LEGENDS

**Supervivencia por oleadas en 3D para navegador. Eliges un meca que se transforma entre robot y vehículo y aguantas en una arena orbital contra la Legión Umbra.**

Hecho con [Three.js](https://threejs.org/) r160 y nada más: no hay imágenes, ni sonidos, ni modelos 3D en el repositorio. Las texturas se pintan con Canvas 2D, los mecas se modelan con primitivas y el audio se sintetiza con Web Audio API, todo en tiempo de ejecución.

### ▶ Jugar: **https://nicoelmaster.github.io/ironshift-arena-legends/**

![Pantalla de título](docs/capturas/01-titulo.jpg)

---

## Índice

- [Cómo se juega](#cómo-se-juega)
- [El hangar: 3 eras, 9 leyendas](#el-hangar-3-eras-9-leyendas)
- [La transformación](#la-transformación)
- [La Legión Umbra](#la-legión-umbra)
- [Progresión: oleadas, niveles y mejoras](#progresión-oleadas-niveles-y-mejoras)
- [En el celular](#en-el-celular)
- [Cómo está hecho](#cómo-está-hecho)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Ejecutarlo en local](#ejecutarlo-en-local)
- [Compatibilidad](#compatibilidad)
- [Créditos](#créditos)

---

## Cómo se juega

Entras a la arena, sobrevives oleadas que no paran de crecer y subes de nivel recogiendo **ionita**, el cristal que sueltan los enemigos al caer. Cada tres oleadas aparece el jefe. Cuando tu integridad llega a cero, se guarda tu récord y vuelves a empezar.

Lo que hace distinto al juego es que **tienes dos formas de pelear y puedes cambiar entre ellas en cualquier momento**:

| | Modo robot | Modo vehículo |
|---|---|---|
| Movimiento | Caminas y apuntas por separado | Conduces: aceleras, giras y derrapas |
| Ataque | El arma de tu leyenda | Embistes con turbo; una torreta dispara sola |
| Esquiva | Dash con invulnerabilidad | Turbo |

### Controles

**En computador**

| Tecla | Acción |
|---|---|
| `WASD` o flechas | Mover |
| Ratón | Apuntar (con asistencia que engancha enemigos en un cono frontal) |
| Clic izquierdo | Disparar en robot · Turbo en vehículo |
| `Espacio` | Transformar |
| `Shift` | Dash en robot · Turbo en vehículo |
| `E` o clic derecho | Overdrive |
| `Q` | Refuerzo Multiversal |
| `F` | Activar o desactivar el auto-disparo (se recuerda entre partidas) |
| `1` `2` `3` | Elegir mejora al subir de nivel |
| `Esc` o `P` | Pausa |
| `M` | Silenciar |

El juego se pausa solo si pierdes el foco de la ventana o cambias de pestaña.

**En celular**

Joystick virtual que nace donde pongas el dedo en la mitad izquierda, y cinco botones a la derecha: `FUEGO`, `DASH`, `TRANSFORMAR`, `OVERDRIVE` y `ALIADO`. El apuntado es automático y el auto-disparo viene activado. Si tocas la pantalla el juego pasa a controles táctiles, y si vuelves al teclado regresa a retícula y ratón, sin recargar.

---

## El hangar: 3 eras, 9 leyendas

Cada era tiene su propia identidad visual, y tres leyendas dentro de ella. Puedes girar el modelo arrastrando y transformarlo antes de entrar a la arena para ver sus dos formas.

| Era | Estilo |
|---|---|
| **RETRO** · Era Clásica | Proporciones heroicas cuadradas, colores primarios saturados y cromo brillante |
| **TITÁN** · Era Cinemática | Armadura multicapa, esqueleto mecánico visible y óptica muy luminosa |
| **NEÓN** · Era Prisma | Líneas afiladas, placas biseladas sin nariz y neón cian |

| Selección de leyenda | La misma leyenda en modo vehículo |
|---|---|
| ![Hangar](docs/capturas/02-hangar.jpg) | ![Hangar en modo vehículo](docs/capturas/03-hangar-vehiculo.jpg) |

### El elenco

| Leyenda | Era | Rol | Arma | Vehículo | Especial |
|---|---|---|---|---|---|
| **ATLAS** | Retro | Líder de rescate · Equilibrado | Rifle Pulsar — 24 de daño cada 0,26 s | Camión de rescate 6×6 | Embestida pesada (80) |
| **VOLTA** | Retro | Explorador · Agilidad | Bláster de Plasma — 8,5 de daño cada 0,10 s | Buggy de arena | Turbo de recarga veloz (1,9 s, el más corto) |
| **SURCO** | Retro | Demolición · Área | Lanzagranadas de tambor — 30 de daño, 2,7 de radio | Tractor minero | Sacudida sísmica (70) |
| **BASTIÓN** | Titán | Asalto pesado · Ofensivo | Cañón de Ráfaga — 6 proyectiles de 11 por disparo | Blindado de asalto 8×8 | Embestida térmica (90, la más alta) |
| **NOVA** | Titán | Velocista · Ofensivo | Cañón de Brazo — 13 de daño cada 0,15 s | Hiperauto de cuña | Giro relámpago (55) |
| **TALADRO** | Titán | Perforador · Línea | Riel Perforante — 46 de daño, atraviesa toda la fila | Perforadora oruga | Barrena imparable (golpea cada 0,09 s) |
| **AEGIS** | Neón | Tanque táctico · Escudo | Cañón Gemelo — ráfagas de 2 tiros de 15 | Tanque flotante | Embate de escudo (62, recupera escudo al golpear) |
| **VEGA** | Neón | Ultra ágil · Evasión | Doble Bláster — 7,5 de daño cada 0,085 s (la cadencia más alta) | Monociclo de energía | Fase evasiva (0,6 s de invulnerabilidad) |
| **AURA** | Neón | Cazadora aérea · Teledirigido | Enjambre de microcohetes — 4 por salva, guiados | Jet VTOL | Estela de plasma (quema el suelo en turbo) |

Los extremos del elenco: **VEGA** es la más rápida (32 en vehículo) y la más frágil (85 de integridad); **TALADRO** es el más resistente (190) y el más lento (19); **AEGIS** tiene el escudo más alto del juego (115); **BASTIÓN** pega más fuerte al embestir (90).

---

## La transformación

No es un cambio de modelo ni un clip de animación. Un **único valor continuo** entre 0 y 1 gobierna todo: apaga el ciclo de caminata, comprime el chasis sobre un pivote y lleva cada pieza de carrocería desde el hueso al que está anclada en el robot hasta su pose final de vehículo, describiendo un arco.

Por eso es **interrumpible y reversible**: si vuelves a pulsar a medio camino, el meca regresa desde donde esté.

Justo a la mitad de la animación — en los dos sentidos — se libera una **onda de choque de radio 4,8** que hace 18 de daño y empuja a los enemigos ligeros mucho más lejos que a los pesados. Transformarse también reduce al 35 % el daño que recibes mientras el meca está ocupado, así que es una maniobra defensiva además de ofensiva.

![Onda de transformación](docs/capturas/05-transformacion.jpg)

---

## La Legión Umbra

Seis tipos de enemigo, cada uno con su propia máquina de estados, y un jefe.

| Enemigo | Vida | Comportamiento |
|---|---|---|
| **Rastreador** | 28 | Orbita a tu alrededor y, si te pilla cerca con línea de visión, hace una embestida corta. Dispara ráfagas de 2 balas, y de 3 desde la oleada 3. |
| **Cuervo** | 44 | Tirador alado. Mantiene la distancia y dispara abanicos de 3 proyectiles. |
| **Coloso** | 170 | Unidad pesada que resiste el empuje. Pisotón telegrafiado de cerca, mortero de lejos que predice dónde vas a estar. |
| **Chispa** | 16 | Dron kamikaze: te persigue zigzagueando y se arma con 0,5 s de aviso. Si lo derribas antes de que detone, explota contra los suyos y hace más daño. |
| **Vigía** | 70 | Francotirador de tres patas. Telegrafía con un láser rojo de 1,1 s que se corta exactamente donde hay un pilar. |
| **SOBERANO ECLIPSE** | 1700 | El jefe. Aparece cada 3 oleadas y gana un 45 % de vida cada vez. |

El jefe elige entre cuatro ataques según la distancia: bombardeo de misiles escalonados con el primero cayendo justo sobre ti, rayo de fusión que carga y barre un arco, descarga circular de 18 proyectiles, e invocación de Rastreadores. Al derrotarlo hay cámara lenta y botín de reparación garantizado.

![Combate contra el jefe](docs/capturas/07-jefe.jpg)

**Los pilares no son decorado.** Los seis pilares hexagonales de la arena tienen colisión real: los enemigos no disparan a través de ellos, el rayo del jefe y el láser del Vigía se cortan contra ellos, y el apuntado automático penaliza los objetivos que están tapados. Usar la cobertura funciona.

---

## Progresión: oleadas, niveles y mejoras

La composición de cada oleada sale de una fórmula, no de una lista fija: cuantos más avanzas, más Rastreadores, y los tipos pesados van entrando a medida que suben las oleadas. En las oleadas de jefe la escolta se reduce a la mitad para que el jefe sea el protagonista.

La dificultad escala en tres multiplicadores independientes — vida, daño y velocidad — con la velocidad topada en +35 % para que nunca se vuelva imposible de esquivar. El gasto se controla por **concurrencia**, no por ritmo: hay un límite de enemigos vivos a la vez que crece con la oleada hasta un tope duro de 18.

| Combate y recogida de ionita | Elección de mejora al subir de nivel |
|---|---|
| ![Combate](docs/capturas/04-combate.jpg) | ![Mejoras](docs/capturas/08-mejoras.jpg) |

### 16 mejoras en seis categorías

Al subir de nivel el juego se detiene y te ofrece **3 de 16 mejoras**, sin repetir y sin pasar del tope de cada una. Si estás por debajo del 50 % de integridad, se fuerza la opción de reparación.

- **Ofensiva** — Plasma Mejorado, Cadencia Rápida, Proyectiles Perforantes, Núcleo Crítico
- **Defensa** — Blindaje de Ionita, Escudo Ampliado, Nanorreparación
- **Soporte** — Reparación de Emergencia, Imán de Ionita
- **Vehículo** — Turbo Destructivo, Torreta Reforzada
- **Movilidad** — Motor Afinado, Propulsores de Impulso
- **Especial** — Overdrive Prolongado, Enlace Multiversal, Onda de Transformación

### Overdrive

Un medidor que se llena recogiendo ionita y abatiendo enemigos. Al activarlo sueltas un pulso que daña en un radio amplio y **destruye las balas enemigas** del área, y durante 8 segundos disparas a 2,6× de cadencia con más daño, más velocidad y la torreta acelerada.

### Refuerzo Multiversal

Invocas a **otra leyenda** controlada por la máquina, siempre distinta a la tuya y preferentemente de otra era. Entra embistiendo en modo vehículo y luego pelea en robot manteniendo la distancia, flanqueando y recalculando objetivo. Se marcha si mueres.

| Vehículo y torreta automática | Refuerzo aliado peleando a tu lado |
|---|---|
| ![Modo vehículo](docs/capturas/06-vehiculo.jpg) | ![Refuerzo Multiversal](docs/capturas/09-refuerzo.jpg) |

### Potenciadores y eventos

Cinco potenciadores temporales caen durante la partida: **Disparo Triple**, **Barrera Total**, **Imán Total**, **Furia ×2** y **Campo Cronos** (que ralentiza a los enemigos sin tocar tu propio tiempo). Y desde la oleada 2 pueden dispararse eventos de arena: **Lluvia de Meteoritos**, **Enjambre de Chispas**, **Ionita Doble** y **Suministros**.

Al morir se guardan cuatro récords: el global y uno por cada era.

---

## En el celular

La interfaz se reorganiza por completo en pantallas verticales, y el perfil de calidad baja automáticamente: menos resolución de sombras, sin bloom y sin sombras de enemigos.

| Título | Hangar | Combate |
|---|---|---|
| ![Título en móvil](docs/capturas/11-movil-titulo.jpg) | ![Hangar en móvil](docs/capturas/12-movil-hangar.jpg) | ![Combate en móvil](docs/capturas/13-movil-combate.jpg) |

---

## Cómo está hecho

**5.768 líneas de JavaScript en 55 módulos ES, 324 líneas de CSS en 9 hojas, y una sola dependencia: Three.js r160, servida desde el propio repositorio.** Sin empaquetador, sin paso de compilación, sin `npm install`. El navegador carga los módulos directamente.

### Sin archivos de recursos

| Qué | Cómo |
|---|---|
| **17 texturas** (paneles, rejillas, orugas, llamas, suelo, ventanas, emblemas…) | Se pintan con Canvas 2D al arrancar y se suben como `CanvasTexture`. El blindaje se genera partiendo el lienzo en binario hasta profundidad 4, con remaches y rejillas colocados por azar, así que no se repite visiblemente. |
| **Audio completo** | Se sintetiza con Web Audio API sobre dos primitivas: osciladores con envolvente y filtro, y ruido filtrado desde un único búfer de ruido blanco. Todo pasa por un bus con compresor maestro y un limitador de voces. |
| **9 mecas y 6 enemigos** | Se modelan con un mini-lenguaje sobre Three.js: placas extruidas con bisel desde contornos 2D simétricos, cajas biseladas, tubos, pistones telescópicos y ruedas con llanta por torno y huecos reales entre rayos. |
| **Iluminación** | El entorno reflectante se precalcula con `PMREMGenerator` a partir de la `RoomEnvironment` de Three.js. El cielo es un shader de degradado y el planeta del fondo se calcula sumando dos senos. |

### Los nueve mecas, medidos

Cifras reales tomadas del juego en ejecución, **después** de la fusión de mallas por material:

| Leyenda | Mallas | Triángulos |
|---|---:|---:|
| ATLAS | 141 | 21.684 |
| VOLTA | 113 | 15.404 |
| SURCO | 136 | 18.576 |
| BASTIÓN | 133 | 23.504 |
| NOVA | 123 | 18.020 |
| TALADRO | 98 | 10.038 |
| AEGIS | 110 | 9.572 |
| VEGA | 88 | 10.560 |
| AURA | 96 | 9.432 |
| **Total** | **1.038** | **136.790** |

### Decisiones técnicas que vale la pena mirar

**Animación procedural sin skinning.** No hay `SkinnedMesh` ni clips de animación. Las poses se acumulan como deltas sobre la pose de reposo guardada en cada hueso: senos desfasados para las piernas, seno rectificado para las rodillas, valor absoluto del coseno para el rebote de pelvis. Cada instancia arranca con fase aleatoria para que varios mecas no respiren sincronizados.

**Fusión de mallas por material.** Al terminar de construir un meca, el árbol se recorre agrupando geometrías por material y fundiéndolas en un solo búfer por material, corrigiendo el orden de vértices en las piezas espejadas. Las piezas que deben seguir animándose quedan marcadas y fuera de la fusión: es un LOD de jerarquía, no un `merge` ciego.

**Pooling total, cero asignaciones en caliente.** Enemigos, proyectiles (280 del jugador y 280 enemigos en dos `InstancedMesh`), 2.000 chispas, 500 partículas de humo, 150 escombros, 18 explosiones, 30 marcas de suelo, casquillos, recogidas, haces de riel y líneas de francotirador salen de pools dimensionados una sola vez. Los proyectiles muertos se ocultan escribiendo una matriz de escala cero precalculada, así el número de llamadas de dibujo se mantiene constante.

**Colisión analítica, sin motor de física.** Todo se resuelve en 2D sobre el plano horizontal: la ecuación cuadrática del primer contacto segmento-círculo para balas y línea de visión — lo que elimina el túnel de proyectiles rápidos —, trazado rayo-círculo para recortar rieles y rayos contra pilares y muro, y corrección de penetración con reflexión de la componente normal.

**Independencia de la tasa de refresco.** Todo el suavizado usa la forma exponencial `a + (b-a)·(1 - e^(-k·dt))` en lugar de un `lerp` por fotograma, también para la fricción de partículas y las estelas. El comportamiento es el mismo a 30, 60 o 144 FPS. El delta de cada fotograma se recorta a 0,1 s para que un salto de tiempo no rompa la simulación.

**Partículas con shader propio.** Dos materiales sobre el mismo vértice — aditivo para chispas, mezcla normal con borde suavizado para humo — con tamaño de punto corregido por perspectiva y descarte temprano por alfa. Los datos viven en 13 arrays planos de `float` con índice circular de escritura.

**Pipeline HDR de punta a punta.** Render target de medio flotante con 4 muestras de multisampling, tone mapping ACES Filmic, salida sRGB y bloom con umbral alto, de modo que **solo** brillan las superficies emisivas. Un único `EffectComposer` se comparte entre la arena y el hangar reasignando escena y cámara.

**Calidad adaptativa con gobernador de rendimiento.** El perfil detecta pantalla táctil con `matchMedia` y escala bloom, sombras y densidad de píxeles, guardando la elección en el navegador. Además, si la media móvil del tiempo por fotograma se queda alta durante los primeros segundos de partida, el juego baja a calidad baja **una sola vez** y lo avisa con un cartel. El cambio se aplica en caliente, sin recargar.

**Precalentamiento de shaders.** Antes de empezar, el juego instancia fuera de cámara una copia de cada tipo de enemigo, las recogidas, los cinco potenciadores y tres tipos de casquillo, fuerza la compilación del material y lo devuelve todo a los pools, para que la primera aparición de cada cosa no cause un tirón. Entre oleadas pre-construye un meca que falte en la caché.

**Extensión por registro, no por parches.** La IA y la animación de los enemigos son tablas de despacho indexadas por tipo. Las 16 mejoras son datos declarativos con un cierre que solo multiplica una tabla de modificadores. Añadir una leyenda es una entrada de datos y una función constructora.

**HUD con verificación de cambios.** La interfaz es DOM plano sobre el canvas, con una caché que solo escribe cuando el valor cambió de verdad, factores de escala cuantizados para no generar transformaciones por ruido numérico, y nodos reutilizados en anillo para los números de daño flotantes, animados solo con `transform` y `opacity`.

**Retratos renderizados en el motor.** El retrato del piloto que ves en el HUD no es arte externo: se renderiza el hangar con una segunda cámara apuntada al hueso de la cabeza, se recorta el centro y se exporta como JPEG. Si algo falla, el HUD usa un degradado con los colores de la leyenda.

**Degradación controlada ante fallos.** Se comprueba WebGL antes de instanciar nada y, si falta, aparece un mensaje en español explicando qué hacer. La creación del renderer va en `try/catch`, un listener global convierte cualquier fallo de arranque en texto legible dentro de la pantalla de carga, y las excepciones de un fotograma se reportan una sola vez en lugar de congelar la pantalla. El acceso al almacenamiento local está envuelto en `try/catch`, así que el juego funciona en modo incógnito.

![Pausa y ajustes](docs/capturas/10-pausa.jpg)

---

## Estructura del repositorio

```
ironshift-arena-legends/
├── index.html              Marcado de las pantallas, importmap y entrada
├── assets/
│   └── favicon.svg
├── docs/capturas/          Las imágenes de este README
├── src/
│   ├── main.js             Arranque
│   ├── styles/             9 hojas de estilo, una por pantalla
│   │   ├── tokens.css      Variables de color y tipografía, reinicio, lienzo
│   │   ├── buttons.css
│   │   ├── loading.css · title.css · hangar.css · hud.css
│   │   ├── touch.css       Joystick y botones táctiles
│   │   ├── modals.css      Pausa, mejoras y fin de partida
│   │   └── responsive.css  Pantallas estrechas, bajas y apuntadores gruesos
│   ├── engine/             Motor, sin nada del juego  (11 módulos)
│   │   ├── math.js         Interpolación, ángulos, almacenamiento local
│   │   ├── renderer.js     WebGL, calidad adaptativa, entorno PBR, post-proceso
│   │   ├── textures.js     Las 17 texturas procedurales
│   │   ├── materials.js    Materiales compartidos y caché de pinturas
│   │   ├── geometry.js     Perfiles extruidos, primitivas cacheadas, piezas
│   │   ├── bake.js         Fusión de mallas por material
│   │   ├── audio.js        Síntesis con Web Audio API
│   │   └── fx/             pools · lights · impacts · effects
│   ├── mechs/              Los mecas  (13 módulos)
│   │   ├── mech.js         Esqueleto articulado y transformación
│   │   ├── legends.js      Datos de las 3 eras y las 9 leyendas
│   │   ├── parts.js        Piezas compartidas
│   │   ├── roster.js       Registro de constructores y caché de modelos
│   │   └── legends/        Un archivo por leyenda: atlas, volta, surco,
│   │                       bastion, nova, taladro, aegis, vega, aura
│   ├── world/              La arena y lo que la habita  (9 módulos)
│   │   ├── arena.js · hangar.js
│   │   ├── enemies.js      Definiciones, modelos, clase Enemy y pool
│   │   ├── ai.js           Comportamiento y animación por tipo
│   │   ├── projectiles.js · beam.js · snipe.js · pickups.js
│   │   └── waves.js        Composición y ritmo de las oleadas
│   ├── game/               Reglas de la partida  (16 módulos)
│   │   ├── state.js · run.js · collision.js
│   │   ├── player.js · combat.js · weapons.js · moves.js · rails.js
│   │   ├── powers.js · hazards.js · upgrades.js · progression.js
│   │   ├── ally.js · events.js · extras.js
│   │   └── loop.js         Bucle principal, cámara y pantalla de título
│   └── ui/                 Interfaz  (5 módulos)
│       ├── dom.js · input.js · hud.js · settings.js · hangar.js
└── vendor/
    └── three/              Three.js r160: el build y los 12 complementos
                            que el juego usa, nada más (1,3 MB)
```

Las capas van de abajo hacia arriba: `engine` no sabe nada del juego, `mechs` y `world` construyen el contenido, `game` pone las reglas y `ui` las muestra.

---

## Ejecutarlo en local

El juego son archivos estáticos, pero usa módulos ES, así que **no funciona abriendo `index.html` con doble clic** (el navegador bloquea los módulos con `file://`). Hay que servirlo:

```bash
git clone https://github.com/NicoElMaster/ironshift-arena-legends.git
cd ironshift-arena-legends

# con Python (ya viene instalado en Linux y macOS)
python3 -m http.server 8000

# o con Node
npx serve .
```

Y abrir `http://localhost:8000`.

No hay que instalar nada más: Three.js está dentro del repositorio.

> Para depurar: si defines `window.__IRON_DEBUG = true` antes de que cargue el módulo, el juego expone sus estructuras internas en `window.__iron` (estado, jugador, leyendas, funciones para generar enemigos, aplicar potenciadores, subir de nivel…).

---

## Compatibilidad

- Necesita **WebGL** con aceleración por hardware. Si falta, el juego lo detecta antes de arrancar y muestra un mensaje explicando qué hacer en lugar de quedarse en negro.
- Funciona en escritorio con teclado y ratón, y en celular con controles táctiles.
- La tipografía se carga de Google Fonts. Si no hay conexión, el CSS cae a la tipografía del sistema y el juego sigue funcionando igual, porque Three.js se sirve desde el propio repositorio.

---

## Créditos

Diseño, programación y arte procedural: **Nicolás Moreno** ([@NicoElMaster](https://github.com/NicoElMaster)).

Este proyecto usa [Three.js](https://github.com/mrdoob/three.js) r160, bajo licencia MIT. La copia incluida en `vendor/three/` conserva su archivo `LICENSE`.

La tipografía [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch) se carga desde Google Fonts, bajo SIL Open Font License.
