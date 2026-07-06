# Especificación de base de datos — Aplicación de tests

Documento de referencia para crear la base de datos de una aplicación web de tests de opción múltiple. La especificación es neutral respecto a la tecnología: describe tablas, campos, tipos y relaciones de forma genérica para que puedas traducirla a cualquier motor SQL (PostgreSQL, MySQL, SQLite, etc.) o a un ORM (Prisma, TypeORM, Sequelize, Django ORM, etc.).

Corresponde a la **primera etapa** del diseño: el banco de preguntas y su filtrado por tema, nivel y número de preguntas. El registro de intentos e historial de usuarios se contempla para una etapa posterior y no forma parte de este documento.

---

## Resumen del modelo

El modelo se compone de cuatro tablas. La tabla `preguntas` es el centro del diseño: se relaciona con `temas` y `niveles` (de los que es hija) y con `respuestas` (de la que es padre). Las respuestas obtienen su tema y nivel de forma indirecta, a través de la pregunta a la que pertenecen, lo que evita duplicar información.

| Tabla | Propósito |
|-------|-----------|
| `temas` | Catálogo de temas o tecnologías (React, JavaScript, TypeScript, etc.). |
| `niveles` | Catálogo de niveles de dificultad (Básico, Intermedio, Avanzado). |
| `preguntas` | Banco de preguntas, cada una asociada a un tema y un nivel. |
| `respuestas` | Opciones de respuesta de cada pregunta (4 por pregunta, 1 correcta). |

---

## Convenciones de tipos

Los tipos se expresan de forma genérica. Esta es la correspondencia sugerida según el motor:

| Tipo genérico | PostgreSQL | MySQL | SQLite |
|---------------|------------|-------|--------|
| `entero` (PK autoincremental) | `SERIAL` / `INT GENERATED` | `INT AUTO_INCREMENT` | `INTEGER` |
| `texto_corto` | `VARCHAR(n)` | `VARCHAR(n)` | `TEXT` |
| `texto_largo` | `TEXT` | `TEXT` | `TEXT` |
| `booleano` | `BOOLEAN` | `TINYINT(1)` / `BOOLEAN` | `INTEGER` (0/1) |
| `fecha_hora` | `TIMESTAMP` | `DATETIME` / `TIMESTAMP` | `TEXT` / `INTEGER` |

Recomendación sobre fechas: guardar siempre en UTC para evitar ambigüedades de zona horaria si la aplicación llega a tener usuarios o administradores en distintas regiones.

---

## Tabla: `temas`

Catálogo de temas o tecnologías sobre las que se generan las preguntas.

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | entero | PK, autoincremental, no nulo | Identificador único del tema. |
| `nombre` | texto_corto | no nulo, único | Nombre del tema (ej. "React", "TypeScript"). |
| `fecha_creacion` | fecha_hora | no nulo, valor por defecto = fecha/hora actual | Se asigna automáticamente al insertar; no cambia. |
| `fecha_actualizacion` | fecha_hora | no nulo, valor por defecto = fecha/hora actual | Se asigna al insertar y se actualiza en cada modificación. |

Notas:
- `nombre` se define como único para evitar temas duplicados.

---

## Tabla: `niveles`

Catálogo de niveles de dificultad.

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | entero | PK, autoincremental, no nulo | Identificador único del nivel. |
| `nombre` | texto_corto | no nulo, único | Nombre del nivel (ej. "Básico", "Intermedio", "Avanzado"). |
| `fecha_creacion` | fecha_hora | no nulo, valor por defecto = fecha/hora actual | Se asigna automáticamente al insertar; no cambia. |
| `fecha_actualizacion` | fecha_hora | no nulo, valor por defecto = fecha/hora actual | Se asigna al insertar y se actualiza en cada modificación. |

Notas:
- Se mantiene como tabla independiente (en lugar de un valor fijo dentro de `preguntas`) para permitir agregar, reordenar o describir niveles en el futuro sin alterar la estructura.

---

## Tabla: `preguntas`

Banco de preguntas. Cada pregunta pertenece a un único tema y a un único nivel.

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | entero | PK, autoincremental, no nulo | Identificador único de la pregunta. |
| `id_tema` | entero | FK → `temas.id`, no nulo | Tema al que pertenece la pregunta. |
| `id_nivel` | entero | FK → `niveles.id`, no nulo | Nivel de dificultad de la pregunta. |
| `texto` | texto_largo | no nulo | Enunciado de la pregunta. |
| `explicacion` | texto_largo | nulo permitido | Explicación opcional de la respuesta correcta, para mostrar tras responder. |
| `activo` | booleano | no nulo, valor por defecto = verdadero | Permite desactivar una pregunta sin borrarla. |
| `fecha_creacion` | fecha_hora | no nulo, valor por defecto = fecha/hora actual | Se asigna automáticamente al insertar; no cambia. |
| `fecha_actualizacion` | fecha_hora | no nulo, valor por defecto = fecha/hora actual | Se asigna al insertar y se actualiza en cada modificación. |

Notas:
- Se recomienda crear índices sobre `id_tema` e `id_nivel`, ya que son la base de casi todas las consultas de filtrado.
- La regla de negocio "cada pregunta debe tener exactamente 4 respuestas y exactamente 1 correcta" no puede garantizarse solo con la estructura de tablas; debe validarse desde la lógica de la aplicación (o mediante triggers si el motor lo permite).

---

## Tabla: `respuestas`

Opciones de respuesta asociadas a cada pregunta.

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | entero | PK, autoincremental, no nulo | Identificador único de la respuesta. |
| `id_pregunta` | entero | FK → `preguntas.id`, no nulo | Pregunta a la que pertenece esta respuesta. |
| `texto` | texto_largo | no nulo | Contenido de la opción de respuesta. |
| `es_correcta` | booleano | no nulo, valor por defecto = falso | Verdadero solo en la opción correcta; falso en las demás. |
| `fecha_creacion` | fecha_hora | no nulo, valor por defecto = fecha/hora actual | Se asigna automáticamente al insertar; no cambia. |
| `fecha_actualizacion` | fecha_hora | no nulo, valor por defecto = fecha/hora actual | Se asigna al insertar y se actualiza en cada modificación. |

Notas:
- De las 4 respuestas de cada pregunta, `es_correcta` debe ser verdadero en una sola fila.
- El orden en que se muestran las opciones se recomienda aleatorizar desde la aplicación.

---

## Relaciones

Todas las relaciones son de tipo **uno a muchos** (1:N). El lado "uno" es la tabla padre; el lado "muchos" es la tabla hija, que guarda la llave foránea.

| Relación | Cardinalidad | Llave foránea | Descripción |
|----------|--------------|---------------|-------------|
| `temas` → `preguntas` | 1:N | `preguntas.id_tema` → `temas.id` | Un tema agrupa muchas preguntas; cada pregunta tiene un solo tema. |
| `niveles` → `preguntas` | 1:N | `preguntas.id_nivel` → `niveles.id` | Un nivel agrupa muchas preguntas; cada pregunta tiene un solo nivel. |
| `preguntas` → `respuestas` | 1:N | `respuestas.id_pregunta` → `preguntas.id` | Una pregunta tiene varias respuestas; cada respuesta pertenece a una sola pregunta. |

Comportamiento sugerido de las llaves foráneas:
- En `preguntas`: restringir el borrado de un `tema` o `nivel` que aún tenga preguntas asociadas (evita dejar preguntas huérfanas).
- En `respuestas`: borrado en cascada desde `preguntas`, de modo que al eliminar una pregunta se eliminen también sus respuestas.

---

## Flujo de uso previsto

1. El usuario elige un **tema**, un **nivel** y un **número de preguntas**.
2. La aplicación consulta `preguntas` filtrando por `id_tema`, `id_nivel` y `activo = verdadero`, y selecciona N registros de forma aleatoria.
3. Para cada pregunta seleccionada se obtienen sus 4 filas de `respuestas`.
4. Las opciones se muestran en orden aleatorio; al responder, se compara la elección contra el campo `es_correcta`.
5. (Opcional) Tras responder, se muestra el campo `explicacion` de la pregunta.

---

## Campos reservados para etapas futuras

Los siguientes campos y tablas no forman parte de esta etapa, pero el diseño actual permite incorporarlos sin modificar lo existente:

- En `preguntas` y `respuestas`: campo de orden, estado activo de respuestas, autor, etiquetas (tabla de tags con relación muchos a muchos).
- Nuevas tablas para el historial: `usuarios`, `intentos` (tema, nivel, fecha, puntaje) y `detalle_intento` (qué respondió el usuario en cada pregunta del intento). Estas se conectarían al esquema actual sin alterarlo.
