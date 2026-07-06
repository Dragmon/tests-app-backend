-- CreateTable
CREATE TABLE "temas" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "temas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "niveles" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "niveles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "preguntas" (
    "id" SERIAL NOT NULL,
    "id_tema" INTEGER NOT NULL,
    "id_nivel" INTEGER NOT NULL,
    "texto" TEXT NOT NULL,
    "explicacion" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "preguntas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "respuestas" (
    "id" SERIAL NOT NULL,
    "id_pregunta" INTEGER NOT NULL,
    "texto" TEXT NOT NULL,
    "es_correcta" BOOLEAN NOT NULL DEFAULT false,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "respuestas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "temas_nombre_key" ON "temas"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "niveles_nombre_key" ON "niveles"("nombre");

-- CreateIndex
CREATE INDEX "preguntas_id_tema_idx" ON "preguntas"("id_tema");

-- CreateIndex
CREATE INDEX "preguntas_id_nivel_idx" ON "preguntas"("id_nivel");

-- CreateIndex
CREATE INDEX "respuestas_id_pregunta_idx" ON "respuestas"("id_pregunta");

-- AddForeignKey
ALTER TABLE "preguntas" ADD CONSTRAINT "preguntas_id_tema_fkey" FOREIGN KEY ("id_tema") REFERENCES "temas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "preguntas" ADD CONSTRAINT "preguntas_id_nivel_fkey" FOREIGN KEY ("id_nivel") REFERENCES "niveles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "respuestas" ADD CONSTRAINT "respuestas_id_pregunta_fkey" FOREIGN KEY ("id_pregunta") REFERENCES "preguntas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
