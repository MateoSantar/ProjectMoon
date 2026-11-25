#Mini-Campaña #Web

# Programa de Mejora · guía del máster

El portal de alistamiento de [[Transhumanism & Upgrade]] para los teléfonos de la mesa. Lo sirve el servidor de la campaña en `http://tyu.localhost/` (modo local) o `http://tyu.local/` (modo wifi). Funciona sin internet: las fuentes están en `sitio/fuentes/`.

Al entrar, el sitio le asigna a cada dispositivo un **número de aspirante** (`T9-0000-000`) y lo guarda. Ese número aparece en la franja de arriba, en el código de barras del pie, en el comprobante de turno y en cada consulta («Consulta registrada a nombre del aspirante…»).

> [!warning] Solo para el máster
> Esta nota y `secretos/` no se publican. Los jugadores ven solo `sitio/`.
> Ningún secreto está en el código fuente: los números que abren el legajo se comprueban por huella y el legajo vive en un archivo con nombre al azar.

## Vistas

| Ruta | Qué es |
|---|---|
| `#/` Programa | Portada: lema, cifras, comunicados del ciclo, plazas de Conversión, testimonios |
| `#/series` Series | La escalera de mejoras (V-1 a M-5) y la curva de salario. La Serie P figura tachada |
| `#/serie/n-4` | Ficha técnica de cada serie: qué reemplaza, prestaciones, efectos, qué pasa con lo retirado y un plano del cuerpo |
| `#/simulador` ¿Cuánto cobrarías? | **La interacción propia.** Se toca el plano del cuerpo o la lista y se instalan piezas respetando la escalera. Sube el salario, baja la carne y el nombre civil que escribió el jugador se va tapando letra por letra. Con N-4 pasa a figurar por número; con M-5, «Nombre civil: en el archivo». Muestra cuánto recupera el pañol si te dan de baja |
| `#/turnos` Turnos | Día, hora libre, serie y número: genera un comprobante con box, puerta de entrada y de salida, y código de barras. Queda guardado en el dispositivo |
| `#/familias` Familias | Consulta de unidad por número (acá está el secreto) y preguntas de las familias |
| `#/reglamento` Reglamento | Reglamentos 9-A y 9-R, devolución de piezas (precios) y costumbres |
| `#/legajo` | El legajo de la Serie P. Solo aparece en el menú, en rojo, después de abrirlo |

Parámetros útiles: `?cerrar` borra todo lo guardado en el dispositivo (número de aspirante, turno, simulador, legajo). `?sim=V-1,B-2D,C-3` precarga el simulador. `?turno=Jueves,07:20,N-4` precarga un comprobante. `?consulta=T9-0447-221` corre una consulta. `?ya` frena las animaciones (capturas).

## Cómo se usa en la mesa

- **Ficha del Sector 9:** salarios, el código de barras en la nuca y las costumbres de los soldados («dado de baja», el cumpleaños de alistamiento, paso 112).
- **Botín:** la tabla de devoluciones dice cuánto paga T&U por las piezas que les saquen a los de Sangre de Silicio, por ejemplo un brazo B-2 a 25.000 ahn. Cobrarlas exige ir al Sector 9 y declarar dónde se obtuvieron. En el mercado negro del Once, la prótesis vale 15.000 y suma Ruido (guion de la sesión 1).
- **Consulta de unidad:** cualquier número `T9-0000-000` da una respuesta. Las fijas están en `datos.js` (`unidades`); el resto se calcula del número y siempre da lo mismo. Sirve para que los PJ investiguen a un soldado o a un Remachado.
- **Comunicados con gancho:** «Sobre los hechos en el Sector 11» (T&U se desentiende del grupo, pero reclama las piezas) y el contrato abierto que excluye a las oficinas «Plaga Urbana», o sea a Light House.

## El secreto: el legajo de la Serie P

**Cómo se llega:**
1. La pista pública: el pie y la escalera dicen «Series discontinuadas: P (año 6). Consulta restringida». La Serie P tachada en la escalera lleva a Familias.
2. En Familias se consulta una unidad «por el número tatuado en la nuca, debajo del código de barras».
3. Los números que abren el legajo son los de dos unidades de Sangre de Silicio:
   - **`T9-P-H03`**: H-3, el que escribe «mamá ya llegué» en el chat. Los PJ lo leen en su nuca en el taller (sesión 2).
   - **`T9-P-A01`**: Dínamo. Lo tiene en la nuca, debajo del parlante.
   - También sirven sin el prefijo (`P-H03`, `P-A01`). No importan mayúsculas, guiones ni espacios.
4. Aparece «Consulta restringida» y un botón **Abrir legajo PE-6**. El legajo queda en el menú de ese dispositivo y la fila de la unidad consultada aparece resaltada.

Cualquier otro número que empiece con `T9-P` responde «Serie no válida» y no abre nada. Un número mal formado pide el formato.

**Qué revela** (legajo `secretos/serie-p.json`):
- La Serie P fue una conversión completa en 21 días, en lugar de 140, hecha con soldados del Depósito de Bajas, **sin consentimiento y sin registro ante Black Judge**. Ante la ley, las unidades no son personas ni forjados.
- Las 14 unidades (A-01 a H-04) y el motivo por el que dieron de baja a cada una. H-03 tenía diecisiete años.
- Sin celda húmeda se quedan «de pie y con los ojos abiertos»: son los «hermanos» apagados del taller.
- A-01 tiene el módulo de mando y habla por un parlante en la garganta: es Dínamo.
- La técnica a cargo (artífice `T9-0930-017`) se fue el día 201 del año 6 con las 14 unidades, los planos de la celda y un camión, rumbo al Sector 11.
- La orden vigente: recuperar las unidades (800.000 ahn por unidad entera, 250.000 por núcleo). Los civiles en su poder «no son asunto del Programa». Si una oficina externa las encuentra, comprarle el silencio. Es una oferta posible para Light House en la sesión 2.

### Editar o volver a sellar

- Números que abren y lo que contesta cada uno: `secretos/consulta.json` (claves normalizadas: minúsculas, solo letras y números).
- Contenido del legajo: `secretos/serie-p.json`. Los bloques son de tipo `texto`, `tabla` u `orden`. En `pie`, `{aspirante}` se reemplaza por el número del dispositivo.
- Después de editar, corré `python secretos/sellar.py` desde la carpeta `Web`. Genera `sitio/u/<huella>.json` (uno por número) y `sitio/p/<llave>.json` (el legajo), cada carpeta con un `index.html` vacío para que no se pueda listar.
- La llave está en `secretos/llave.txt` y se reusa. Para que todos tengan que volver a consultar: borrá `llave.txt` y volvé a sellar.

## Editar el resto

Todo el texto público está en `sitio/datos.js`: portal (ciclo, plazas, salario base, cadencia), marquesina, series (salario, carne, días, requisitos, fichas), comunicados, testimonios, reglamentos, devoluciones, preguntas de familias, unidades fijas de la consulta, frases del simulador y turnos. `app.js` no tiene contenido propio. No pongas nada secreto en `datos.js`.

Estilo: hoja técnica de quirófano (blanco `#f2f3ef`, tinta `#0f1316`, azul de instrumental `#1849d6`, rojo `#d0262c` solo para bajas y lo restringido; Archivo de ancho variable y Martian Mono, ambas OFL).

## Lore nuevo para confirmar

Todo esto lo inventé para el sitio. Confirmalo o cambialo:
- **Series del Programa:** V-1 Vigía (ojo), B-2 Brazo de Carga, L-2 Larguero (piernas), C-3 Columna, T-3 Fuelle (pulmones), N-4 Nuca (receptor de Binario de Guerra) y M-5 Conversión (forjado). Salario base de 38.000 ahn y cada serie suma (hasta 215.000).
- **Reglamentos 9-A (alistamiento) y 9-R (reasignación)**, el **Depósito de Bajas 9-D**, el **pañol** (las piezas vuelven al dar de baja), la entrada por la puerta sur y la salida por la norte, y los 14 boxes.
- **Cadencia 112:** la marcha se marca a 112 pasos por minuto.
- **Serie P = Sangre de Silicio:** prototipos de conversión hechos con soldados dados de baja, sin consentimiento ni registro ante Black Judge. **Dínamo = A-01**, **H-3 = H-03**, y los «hermanos» son unidades P sin carga.
- **La técnica que se los llevó** (artífice `T9-0930-017`). El sitio no dice quién es. Encaja con **Arco**, que en el chat maneja el taller y a los hermanos.
- **T&U paga por recuperar las unidades** y ofrecería comprarle el silencio a la oficina que las encuentre.
- El comunicado que excluye a las oficinas «Plaga Urbana» del contrato abierto de T&U.
