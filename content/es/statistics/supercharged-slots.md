# Espacios supercargados

**¿Cómo colocas los módulos para el mayor daño?** Pon los tres módulos de mejora de un arma en los espacios supercargados, y el arma en el que sea adyacente al menor número de ellos. La regla es la misma para cada arma, en una multiherramienta y en una nave, y un cuadrado de cuatro espacios supercargados es la mejor figura para cualquiera de ellas.

Los números de esta página son del lanzarrayos, porque es el arma que medimos: eso no lo convierte en la mejor arma. Otra arma puede golpear más fuerte, o alcanzar un área en lugar de un solo objetivo, y su Daño potencial no se compara con los disparos únicos del lanzarrayos. Lee cada número frente a la misma arma colocada de otra manera.

## El techo

Un lanzarrayos con tres módulos ilegales en un cuadrado, cada uno en su mejor tirada, con su ionizador de cañón y su módulo de rebote junto a ellos, llega a {{topIllegal}} de Daño potencial en una multiherramienta Centinela o un bastón. Ese es el número más alto del lanzarrayos, y nada pasa de él. Con tres de los mejores módulos de clase S en su lugar es {{topS}}. Cada tecnología principal admite tres módulos de mejora, como dice el propio juego (un cuarto los desactiva todos), y ninguna multiherramienta tiene más de cuatro espacios supercargados, así que un arma y sus tres módulos en un cuadrado es lo máximo que puede tener un arma. El ionizador de cañón y el módulo de rebote del propio lanzarrayos no añaden daño, pero el juego cuenta cada uno como vecino de los módulos, así que, colocados junto a ellos, suben el techo de clase S en {{neighbourGain}}: sin ellos es {{squareOnly}}. Lo que queda es el daño propio de la herramienta y lo bien que salió la tirada de cada módulo.

<!-- widget:ceiling -->

El techo ilegal necesita suerte: un módulo ilegal sube tres o cuatro de sus estadísticas, y cada tirada tiene que caer en el extremo alto, lo que es raro. Los módulos de clase S siempre suben cuatro, así que su techo es el que la mayoría de los jugadores puede alcanzar. Los tres módulos se pueden mezclar, dos de clase S y uno ilegal, por ejemplo, pero no cuatro: un cuarto módulo de cualquier clase los desactiva todos. La multiherramienta Exótica que se mide más abajo, con sus propios módulos buenos pero no perfectos y sin ionizador junto a ellos, llegó a {{ownRoyal}} de lo que da su cuadrado con los mejores módulos.

## Tecnología que ayuda a sus vecinos

Alguna tecnología no añade nada al número junto al que está y aun así importa, porque el juego la cuenta como vecina. El lanzarrayos tiene dos así, y el hiperturbo cuatro:

<!-- widget:helpers -->

Así que el mejor lanzarrayos ocupa seis espacios, no cuatro. Aquí está casilla a casilla, con el cuadrado a la derecha:

|          | Izquierda            | Centro               | Derecha                      |
| -------- | -------------------- | -------------------- | ---------------------------- |
| Arriba   |                      |                      | Módulo de rebote             |
| Centro   |                      | Módulo, supercargado | Módulo, supercargado         |
| Abajo    | Ionizador de cañón   | Módulo, supercargado | Lanzarrayos, supercargado    |

Cada uno de los dos ayudantes es adyacente a uno de los módulos que están junto al lanzarrayos, y el tercer módulo, en la esquina opuesta, ya tiene dos.

## Cómo colocarlos

Cuatro espacios supercargados forman una de cinco [figuras](/guides/figures). Aquí está cada una, con el arma en su mejor casilla en el otro color y tres módulos ilegales en su mejor tirada, en cada tipo de multiherramienta, frente a la misma arma y los mismos módulos sin ningún espacio supercargado:

<!-- widget:figures -->

Cualquier figura multiplica el daño por más de tres, y el cuadrado añade solo {{squareEdge}} más que las otras. Dónde está el arma importa más que la figura: en una línea, una esquina o un zigzag, ponla en un extremo; en una T, al pie; y en un cuadrado, en cualquier sitio. En el centro de una T pierde {{figureGap}} frente al cuadrado, el peor lugar que hay. Tengas la figura que tengas, los módulos se quedan con los espacios supercargados: la siguiente sección dice por qué.

## Por qué los módulos quieren los espacios

<!-- widget:rules -->

El arma solo gana del espacio que tiene debajo. Un módulo gana de su espacio y de cada vecino, y más de otro módulo que del arma. Así que un espacio supercargado bajo un módulo sube todo lo que añade ese módulo, y los módulos deben ser adyacentes entre sí más que al arma. Por eso el arma va donde tiene menos vecinos.

## La prueba

Una multiherramienta Exótica de clase S, el lanzarrayos y los mismos tres módulos de lanzarrayos de clase S, movidos de una disposición a otra. El número es el Daño potencial de la herramienta, a la derecha de la pantalla del inventario, y la regla de arriba da cada uno de ellos hasta la última cifra impresa.

<!-- widget:layouts -->

Los pasos son claros. Los módulos sin espacio supercargado se quedan por debajo de dos veces el lanzarrayos solo: tres separados dan {{apart}}, un bloque adyacente de 2×2, {{block}}. Un espacio supercargado bajo el lanzarrayos solo da {{boltSuper}}. El gran paso llega solo cuando los módulos ocupan los espacios supercargados, y el cuadrado, con los cuatro en ellos, da {{square}} veces. Con qué frecuencia una multiherramienta tiene un cuadrado está en [el cuadrado](/guides/square).

## En una nave

Una nave sigue la misma regla, así que coloca sus módulos de la misma manera: un arma y sus tres módulos, los módulos en los espacios supercargados, el arma donde es adyacente al menor número de ellos. Un cuadrado es también aquí la mejor figura: [figuras de las naves](/guides/ship-figures) muestra qué figuras forman los espacios de una nave, y [el cuadrado en una nave](/guides/ship-square), lo raro que es uno. En un [interceptor](/guides/interceptors) de clase S, los módulos de cañón de fotones suben su cañón de centinela, y un espacio supercargado sube cada tarjeta por el mismo 1,25:

<!-- widget:shipCards -->

Una cadencia de disparo de +3 % se convierte en +28 % porque la tarjeta imprime cuánto se mueve la estadística desde su base, y la sobrecarga actúa sobre toda la estadística.

El hiperturbo es donde más tecnología queda adyacente: el propio hiperturbo, los cuatro motores de color y tres módulos, y el inventario los enmarca como un solo grupo. Reserva los espacios supercargados para los tres módulos y el hiperturbo, y coloca los motores de color a su alrededor, como dice la tabla de ayudantes de arriba: un motor de color no añade alcance propio, y en un espacio supercargado no gana nada que puedas ver.

El Daño potencial propio de la nave funciona de otra manera. Cada una de sus siete armas añade hasta 50 y se detiene en cuanto su daño por segundo llega a un tope, así que la pantalla nunca puede mostrar más de {{shipCeiling}}: un combatiente de clase S con su mejor daño y las siete armas en sus topes. Un cañón de centinela con sus tres módulos, o solo en un espacio supercargado, ya llegó a su tope en la medición, así que la pantalla de la nave no puede ordenar las disposiciones como lo hace la pantalla de la multiherramienta; la colocación que gana en la multiherramienta sigue ganando en un combate. Los propios módulos, clase por clase, están en [módulos de multiherramienta](/guides/multitool-modules) y [módulos de nave](/guides/starship-modules).

## En el exotraje, la exonave y un carguero

El exotraje y cada exonave tienen tres espacios supercargados, ninguno adyacente a otro, así que no hay figura que formar: pon un módulo de un tipo en cada uno y coloca el resto de ese tipo a su alrededor, como dice [módulos de exotraje](/guides/exosuit-modules). Los espacios de un carguero pertenecen al carguero, como muestra [cargueros](/guides/freighters). Su tecnología gana de la tecnología adyacente de su tipo por la misma regla que los módulos de un arma: el alcance del hiperturbo del carguero crece cuando sus mejoras de hiperturbo están adyacentes entre sí y al propio hiperturbo, y el propio hiperturbo no gana nada de ellas.

El techo de arriba necesita una herramienta con un 50 % de daño, y un bastón es una que ensamblas tú mismo, como dice [bastones](/guides/staffs). Lo cerca que llegan los mejores hallazgos de clase S de lo más alto de cada estadística está en [mejores multiherramientas](/guides/best-multitools).
