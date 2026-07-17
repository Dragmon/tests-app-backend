import { Router } from "express";
import { prisma } from "../lib/prisma";

const router = Router();

const NUM_PREGUNTAS_MAX = 50;

/**
 * Convierte un valor de query string en un entero positivo, o null si no es válido.
 */
function parsePositiveInt(value: unknown): number | null {
  if (typeof value !== "string" || value.trim() === "") return null;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) return null;
  return parsed;
}

/**
 * Baraja un array in-place usando Fisher-Yates y lo devuelve.
 */
function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

router.get("/generar", async (req, res) => {
  const id_tema = parsePositiveInt(req.query.id_tema);
  const id_nivel = parsePositiveInt(req.query.id_nivel);
  const num_preguntas = parsePositiveInt(req.query.num_preguntas);

  if (id_tema === null) {
    res.status(400).json({
      error: "id_tema es obligatorio y debe ser un entero positivo.",
    });
    return;
  }

  if (id_nivel === null) {
    res.status(400).json({
      error: "id_nivel es obligatorio y debe ser un entero positivo.",
    });
    return;
  }

  if (num_preguntas === null) {
    res.status(400).json({
      error: "num_preguntas es obligatorio y debe ser un entero positivo.",
    });
    return;
  }

  if (num_preguntas > NUM_PREGUNTAS_MAX) {
    res.status(400).json({
      error: `num_preguntas no puede ser mayor que ${NUM_PREGUNTAS_MAX}.`,
    });
    return;
  }

  try {
    const idsAleatorios = await prisma.$queryRaw<{ id: number }[]>`
      SELECT id FROM preguntas
      WHERE id_tema = ${id_tema} AND id_nivel = ${id_nivel} AND activo = true
      ORDER BY RANDOM()
      LIMIT ${num_preguntas}
    `;

    const ids = idsAleatorios.map((row) => row.id);

    const preguntas = await prisma.pregunta.findMany({
      where: { id: { in: ids } },
      select: {
        id: true,
        texto: true,
        explicacion: true,
        id_tema: true,
        id_nivel: true,
        respuestas: {
          select: {
            id: true,
            texto: true,
          },
        },
      },
    });

    const preguntasBarajadas = shuffle(preguntas).map((pregunta) => ({
      ...pregunta,
      respuestas: shuffle([...pregunta.respuestas]),
    }));

    res.status(200).json({
      id_tema,
      id_nivel,
      solicitadas: num_preguntas,
      devueltas: preguntasBarajadas.length,
      preguntas: preguntasBarajadas,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error interno al generar el test." });
  }
});

export default router;
