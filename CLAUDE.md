# CLAUDE.md

Archivo de contexto para Claude Code. Define las decisiones de diseño, el stack y las convenciones de este proyecto para que se respeten de forma consistente en todas las sesiones.

> Estado: **Etapa 1 — banco de preguntas, migración inicial y endpoint de generación de tests completados.** Esquema, migración y seed de datos ya existen, y la API REST con Express (`GET /api/examenes/generar`) ya está implementada y probada de extremo a extremo (ver "Pendiente de completar" para el detalle).

---

## Descripción del proyecto

Backend de datos para una aplicación web de **tests de opción múltiple**. El usuario elige un tema, un nivel de dificultad y un número de preguntas, y la aplicación genera un test a partir de un banco de preguntas. Cada pregunta tiene 4 respuestas posibles, de las cuales solo 1 es correcta.

El proyecto se construye **por etapas**:

- **Etapa 1 (actual):** Banco de preguntas y su filtrado por tema, nivel y número de preguntas. Incluye las tablas `temas`, `niveles`, `preguntas` y `respuestas`. No incluye usuarios ni historial.
- **Etapa 2 (futura):** Registro de intentos e historial de resultados de usuarios. Añadirá tablas como `usuarios`, `intentos` y `detalle_intento`, conectadas al esquema actual sin modificarlo.

La especificación completa de la base de datos está en el archivo `especificacion_base_datos_test.md`. **Esa especificación es la fuente de verdad del modelo de datos**; ante cualquier duda sobre tablas, campos o relaciones, consultarla antes de asumir.

---

## Stack y decisiones de diseño (no cambiar sin confirmación explícita)

- **ORM:** Prisma.
- **Motor de base de datos:** PostgreSQL.
- **Lenguaje/runtime:** Node.js con TypeScript.
- **Gestor de paquetes:** pnpm. Usar siempre `pnpm add` para instalar dependencias y `pnpm prisma` para el CLI de Prisma. **No usar `npm` ni `npx` en ningún momento.**
- **Conexión:** mediante variable `DATABASE_URL` en un archivo `.env`. Nunca incluir credenciales reales en el código ni en el repositorio; usar valores de ejemplo marcados claramente.

Estas decisiones ya están tomadas. Si una tarea pareciera requerir cambiarlas (por ejemplo, otro ORM, otro motor u otro gestor de paquetes), **preguntar primero** en lugar de sustituirlas.

---

## Modelo de datos (resumen)

Cuatro tablas relacionadas mediante relaciones uno a muchos. La tabla `preguntas` es el centro del modelo.

- `temas` — catálogo de temas (React, JavaScript, TypeScript, etc.).
- `niveles` — catálogo de niveles de dificultad (Básico, Intermedio, Avanzado).
- `preguntas` — banco de preguntas; cada una pertenece a un tema y un nivel.
- `respuestas` — opciones de cada pregunta (4 por pregunta, 1 correcta).

Relaciones:
- `temas` 1—N `preguntas` (FK `preguntas.id_tema`).
- `niveles` 1—N `preguntas` (FK `preguntas.id_nivel`).
- `preguntas` 1—N `respuestas` (FK `respuestas.id_pregunta`).

Comportamiento de borrado:
- Borrado en **cascada** de respuestas al eliminar una pregunta.
- Borrado **restringido** de temas y niveles que tengan preguntas asociadas.

Campos de fecha:
- `fecha_creacion`: se asigna automáticamente al crear; no cambia.
- `fecha_actualizacion`: se asigna al crear y se actualiza automáticamente en cada modificación.

> El detalle completo de campos, tipos y restricciones está en `especificacion_base_datos_test.md`.

---

## Reglas de negocio a validar en la aplicación

Estas reglas **no** pueden garantizarse solo con el esquema; deben validarse en la lógica de la aplicación (o con triggers si aplica):

- Cada pregunta debe tener exactamente **4 respuestas**.
- De esas 4 respuestas, exactamente **1** debe tener `es_correcta = true`.
- El orden de las opciones se aleatoriza al mostrarlas al usuario.

---

## Convenciones

- Nombres de tablas y campos en **español** y en **snake_case**, tal como aparecen en la especificación (`id_tema`, `es_correcta`, `fecha_creacion`).
- Mantener los nombres de los modelos de Prisma coherentes con esas tablas.
- No renombrar tablas ni campos definidos en la especificación sin confirmación.
- Crear índices sobre las llaves foráneas de `preguntas` (`id_tema`, `id_nivel`), según recomienda la especificación.
- Guardar las fechas en **UTC**.

---

## Nomenclatura de la base de datos y entornos

Reglas para nombrar la base de datos:

- Usar solo **letras minúsculas, números y guion bajo** (snake_case). Empezar siempre con una letra.
- **No** usar mayúsculas, espacios, guiones medios, acentos ni eñes.
- Mantener el nombre corto y descriptivo del propósito de la aplicación.
- Indicar el **entorno** como sufijo para evitar ejecutar operaciones contra la base equivocada.

Nombres adoptados para este proyecto:

| Entorno | Nombre de la base de datos |
|---------|----------------------------|
| Desarrollo | `tests_app_dev` |
| Producción (futuro) | `tests_app_prod` |

Notas de aplicación:

- En Prisma, el nombre real de la base de datos **no** se define en `schema.prisma`, sino en la última parte de la cadena de conexión `DATABASE_URL` dentro del archivo `.env`.
- Usar la base de datos de **desarrollo** (`tests_app_dev`) por defecto durante la construcción de la Etapa 1. No apuntar a producción sin confirmación explícita.

---

## Flujo de trabajo preferido con Claude Code

- Antes de modificaciones importantes, explicar el plan y pedir aprobación.
- Ante ambigüedad en la especificación, **preguntar en lugar de asumir**.
- No ejecutar migraciones contra la base de datos sin confirmación previa.
- Usar siempre `pnpm` para cualquier comando de gestión de paquetes o ejecución de scripts. Nunca sugerir ni ejecutar comandos con `npm` o `npx`.

---

## Pendiente de completar (una vez construido el proyecto)

> Pedir a Claude Code que rellene estas secciones cuando termine la Etapa 1, ya que conocerá la estructura y comandos reales generados.

### Estructura de carpetas

```
tests-app-backend/
├── .env                       # Variables de entorno (no versionado); DATABASE_URL apunta a tests_app_dev
├── .gitignore
├── CLAUDE.md
├── especificacion_base_datos_test.md
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── prisma.config.ts           # Config de Prisma 7: resuelve DATABASE_URL y el comando de seed
├── tsconfig.json
├── vitest.config.ts            # Config de Vitest (entorno node)
├── prisma/
│   ├── schema.prisma           # Modelos Tema, Nivel, Pregunta, Respuesta
│   ├── seed.ts                 # Script de seed (temas, niveles, preguntas de ejemplo)
│   └── migrations/
│       ├── migration_lock.toml
│       └── 20260704015357_init/
│           └── migration.sql
└── src/
    ├── generated/
    │   └── prisma/             # Cliente de Prisma generado (no editar a mano; ignorado en git)
    ├── lib/
    │   └── prisma.ts            # Cliente Prisma singleton (adapter PrismaPg)
    ├── routes/
    │   ├── examenes.ts          # Router Express: GET /generar
    │   └── examenes.test.ts     # Tests de validación (Vitest + Supertest), sin tocar la BD
    ├── server.ts                # createApp(): configura y devuelve la app Express
    └── index.ts                 # Punto de entrada: levanta el servidor en PORT
```

### Comandos del proyecto

- Instalar dependencias: `pnpm install`
- Generar el cliente de Prisma: `pnpm prisma:generate` (equivale a `pnpm prisma generate`)
- Crear/aplicar una migración en desarrollo: `pnpm prisma:migrate` (equivale a `pnpm prisma migrate dev`)
- Ejecutar el seed: `pnpm prisma:seed` (equivale a `pnpm prisma db seed`)
- Abrir Prisma Studio: `pnpm prisma:studio`
- Validar el schema sin tocar la base de datos: `pnpm prisma validate`
- Levantar el servidor Express en modo desarrollo: `pnpm dev` (usa `ts-node src/index.ts`)
- Compilar a JavaScript: `pnpm build` (equivale a `tsc`, genera `dist/`)
- Levantar el servidor ya compilado: `pnpm start` (equivale a `node dist/index.js`)
- Ejecutar los tests una vez: `pnpm test` (equivale a `vitest run`)
- Ejecutar los tests en modo watch: `pnpm test:watch` (equivale a `vitest`)

### Notas y decisiones surgidas durante el desarrollo

**Estado actual de la Etapa 1:**

- Completado: inicialización del proyecto, instalación de dependencias con pnpm, `prisma init`, creación del `.env` con credenciales reales de desarrollo, generación y validación del `schema.prisma` con las 4 tablas, migración inicial (`20260704015357_init`) aplicada contra `tests_app_dev`, generación del cliente de Prisma, seed con catálogos completos (temas, niveles) más 3 preguntas de ejemplo con sus 4 respuestas cada una, y API REST con Express con el endpoint `GET /api/examenes/generar` implementado y probado de extremo a extremo.
- Pendiente: endpoints adicionales de la Etapa 1 si surgen (por ejemplo, catálogos de temas/niveles), y todo lo correspondiente a la Etapa 2 (usuarios, intentos, historial).

**Endpoint `GET /api/examenes/generar`:**

- Query params obligatorios: `id_tema`, `id_nivel`, `num_preguntas` (todos enteros positivos; `num_preguntas` tiene un máximo de 50 para evitar abusos). Parámetros ausentes o inválidos devuelven `400`.
- Selecciona preguntas **activas** (`activo = true`) que coincidan con `id_tema` e `id_nivel`, aleatorizadas en PostgreSQL vía `$queryRaw` con `ORDER BY RANDOM() LIMIT`.
- La respuesta **omite `es_correcta`** de cada opción (decisión de diseño: evitar que el cliente pueda leer la respuesta correcta directamente de la API de generación; la corrección se resolverá en un endpoint futuro de la Etapa 2).
- El **orden de las preguntas y de las opciones de cada pregunta se baraja en el servidor** (Fisher-Yates), cumpliendo la regla de negocio de aleatorizar las opciones definida más arriba en este archivo.
- Si hay **menos preguntas disponibles que las solicitadas**, el endpoint responde `200` (no error) con las que existan; la respuesta incluye `solicitadas` y `devueltas` para que el cliente sepa si el test quedó incompleto. Si no hay ninguna coincidencia, responde `200` con `preguntas: []`.

**Decisiones técnicas surgidas durante el desarrollo:**

- Prisma 7.8.0 usa el generador `prisma-client` (no `prisma-client-js`) y `prisma.config.ts` para resolver `DATABASE_URL` en lugar de `env()` dentro de `schema.prisma`. Esto es compatible con lo definido en CLAUDE.md (la URL sigue viviendo solo en `.env`).
- `onDelete: Restrict` declarado explícitamente en las relaciones `Pregunta`→`Tema` y `Pregunta`→`Nivel` para mayor claridad en el schema.
- Todos los campos en snake_case exacto sin `@map`, modelos mapeados con `@@map` a sus tablas en español.
- El generador `prisma-client` de Prisma 7 no produce un `index.ts`; el punto de entrada real es `src/generated/prisma/client.ts`, por lo que las importaciones deben apuntar ahí (`from "../src/generated/prisma/client"`).
- Prisma 7 requiere un **driver adapter** explícito para conectar (ya no acepta `new PrismaClient()` sin argumentos): se añadieron las dependencias `@prisma/adapter-pg` y `pg` (+ `@types/pg` en dev), y el cliente se instancia como `new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) })`.
- El seed (`prisma/seed.ts`) se registra en `prisma.config.ts` mediante `migrations.seed: "ts-node prisma/seed.ts"` (formato propio de Prisma 7, en lugar del campo `"prisma.seed"` de `package.json` usado en versiones anteriores). Es idempotente: usa `upsert` para temas/niveles y omite la creación de preguntas de ejemplo si ya existen.
- `tsconfig.json` requirió dos ajustes para que `ts-node` compilara correctamente: (1) se removió `moduleResolution: "node"` por estar deprecado en TypeScript 6, y (2) se agregó `"types": ["node"]` explícito, ya que sin esa declaración TypeScript 6 no resolvía los tipos globales de Node (`console`, `process`) pese a tener `@types/node` instalado.
- La contraseña de PostgreSQL en `DATABASE_URL` puede requerir *percent-encoding* si contiene caracteres especiales (por ejemplo `;` y `#`), ya que rompen el parseo de la cadena de conexión.
- Los `id` de `niveles` (y potencialmente de `temas`) en la base de datos de desarrollo **no siguen necesariamente el orden de creación** que aparece en `prisma/seed.ts` (por ejemplo, "Básico" no es forzosamente `id = 1`). Esto ocurre porque el seed usa `upsert` y se ha reejecutado varias veces durante el desarrollo, así que el orden real de inserción en la tabla no coincide con el orden del array `nombresNiveles`/`nombresTemas` del script. Al probar manualmente el endpoint de generación (o cualquier query por `id_tema`/`id_nivel`), verificar los IDs reales con `pnpm prisma:studio` o una consulta directa en lugar de asumirlos por el orden del seed.
- Express instalado es la versión 5.x (`express@^5.2.1`), no 4.x; su manejo nativo de errores async en handlers async es distinto al de Express 4 (ya no requiere librerías como `express-async-errors` para propagar rechazos de promesas al middleware de errores).
- Tests con Vitest + Supertest, usando `createApp()` de `src/server.ts` sin levantar un servidor real. Por ahora solo cubren validaciones de `GET /api/examenes/generar` (casos que devuelven `400` antes de consultar Prisma) y `GET /health`; el caso exitoso que sí toca la base de datos queda pendiente.
- Esos tests de validación **no tocan la base de datos real** aunque `createApp()` importe el router y este a su vez importe `src/lib/prisma.ts`: `PrismaPg` construye el pool de `pg` de forma perezosa al cargar el módulo, sin ejecutar ninguna conexión ni query hasta que se llama a `prisma.$queryRaw`/`prisma.pregunta.findMany`. Como las validaciones devuelven `400` antes de llegar a esas líneas, el pool nunca se usa. Sí requieren que `.env` tenga un `DATABASE_URL` sintácticamente válido para que el adapter se pueda instanciar.
- Las validaciones de `GET /api/examenes/generar` (`src/routes/examenes.ts`) se separaron en tres checks independientes (`id_tema`, `id_nivel`, `num_preguntas`) en vez de un único `if` combinado, cada uno con su propio mensaje de error que nombra el campo específico. Esto permite que los tests verifiquen no solo el status `400`, sino el motivo real del error.
- Convención adoptada para los tests de validación: cada aserción de `400` va acompañada de una aserción sobre `res.body.error` (que exista y contenga el nombre del campo o valor relevante, p. ej. `"id_nivel"` o `"50"`). Así el test falla si el `400` llega por un motivo distinto al que se está probando, evitando falsos verdes.
