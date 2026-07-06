import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const nombresNiveles = ["Básico", "Intermedio", "Avanzado"];
  const niveles = await Promise.all(
    nombresNiveles.map((nombre) =>
      prisma.nivel.upsert({
        where: { nombre },
        update: {},
        create: { nombre },
      })
    )
  );

  const nombresTemas = ["JavaScript", "TypeScript", "React", "Node.js"];
  const temas = await Promise.all(
    nombresTemas.map((nombre) =>
      prisma.tema.upsert({
        where: { nombre },
        update: {},
        create: { nombre },
      })
    )
  );

  const nivel = (nombre: string) => niveles.find((n) => n.nombre === nombre)!;
  const tema = (nombre: string) => temas.find((t) => t.nombre === nombre)!;

  const preguntaCount = await prisma.pregunta.count();
  if (preguntaCount > 0) {
    console.log("Ya existen preguntas; se omite la creación de preguntas de ejemplo.");
    return;
  }

  await prisma.pregunta.create({
    data: {
      id_tema: tema("JavaScript").id,
      id_nivel: nivel("Básico").id,
      texto: "¿Cuál es el resultado de `typeof null` en JavaScript?",
      explicacion:
        "Es un comportamiento histórico del lenguaje: `typeof null` devuelve 'object' por un bug heredado desde las primeras versiones de JavaScript.",
      respuestas: {
        create: [
          { texto: "'object'", es_correcta: true },
          { texto: "'null'", es_correcta: false },
          { texto: "'undefined'", es_correcta: false },
          { texto: "'number'", es_correcta: false },
        ],
      },
    },
  });

  await prisma.pregunta.create({
    data: {
      id_tema: tema("TypeScript").id,
      id_nivel: nivel("Intermedio").id,
      texto: "¿Qué sintaxis se usa en TypeScript para declarar un parámetro de tipo genérico?",
      explicacion:
        "Los genéricos se declaran con corchetes angulares, por ejemplo `function identidad<T>(valor: T): T`.",
      respuestas: {
        create: [
          { texto: "<T>", es_correcta: true },
          { texto: "generic<T>", es_correcta: false },
          { texto: "type<T>", es_correcta: false },
          { texto: "@Generic", es_correcta: false },
        ],
      },
    },
  });

  await prisma.pregunta.create({
    data: {
      id_tema: tema("React").id,
      id_nivel: nivel("Avanzado").id,
      texto: "¿Qué hook de React memoriza el resultado de un cálculo costoso entre renders?",
      explicacion:
        "`useMemo` memoriza el valor calculado y solo lo recalcula cuando cambian sus dependencias.",
      respuestas: {
        create: [
          { texto: "useMemo", es_correcta: true },
          { texto: "useEffect", es_correcta: false },
          { texto: "useCallback", es_correcta: false },
          { texto: "useRef", es_correcta: false },
        ],
      },
    },
  });

  console.log("Seed completado: temas, niveles y preguntas de ejemplo creados.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
