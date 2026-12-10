-- CreateTable
CREATE TABLE "usuarios" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "papel" TEXT NOT NULL DEFAULT 'usuario',
    "declarouMaioridade" BOOLEAN NOT NULL DEFAULT false
);

-- CreateTable
CREATE TABLE "pedidos" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "usuarioId" TEXT NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'recebido',
    "origem" TEXT NOT NULL DEFAULT 'texto',
    "descricaoTexto" TEXT,
    CONSTRAINT "pedidos_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "imagens_enviadas" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "pedidoId" TEXT NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "nomeOriginal" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "tamanhoBytes" INTEGER NOT NULL,
    "caminhoArquivo" TEXT NOT NULL,
    "consentimentoEm" DATETIME NOT NULL,
    "apagadaEm" DATETIME,
    CONSTRAINT "imagens_enviadas_pedidoId_fkey" FOREIGN KEY ("pedidoId") REFERENCES "pedidos" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "respostas_questionario" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "pedidoId" TEXT NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "localUso" TEXT NOT NULL,
    "oQueVaiSustentar" TEXT NOT NULL,
    "pesoAproximadoKg" REAL,
    "larguraMm" INTEGER NOT NULL,
    "alturaMm" INTEGER NOT NULL,
    "profundidadeMm" INTEGER NOT NULL,
    "criancasOuPets" BOOLEAN NOT NULL DEFAULT false,
    "ferramentasDisponiveis" TEXT NOT NULL,
    "orcamentoBRL" INTEGER,
    CONSTRAINT "respostas_questionario_pedidoId_fkey" FOREIGN KEY ("pedidoId") REFERENCES "pedidos" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "interpretacoes_ia" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "pedidoId" TEXT NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "provedor" TEXT NOT NULL,
    "modelo" TEXT NOT NULL,
    "respostaJson" TEXT NOT NULL,
    "categoriaSugerida" TEXT NOT NULL,
    "modeloParametricoId" TEXT,
    "confianca" REAL,
    CONSTRAINT "interpretacoes_ia_pedidoId_fkey" FOREIGN KEY ("pedidoId") REFERENCES "pedidos" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "projetos" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "pedidoId" TEXT NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modeloId" TEXT NOT NULL,
    "modeloVersao" TEXT NOT NULL,
    "hashVersao" TEXT NOT NULL,
    "entradasJson" TEXT NOT NULL,
    "projetoJson" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'gerado',
    CONSTRAINT "projetos_pedidoId_fkey" FOREIGN KEY ("pedidoId") REFERENCES "pedidos" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "revisoes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projetoId" TEXT NOT NULL,
    "revisorId" TEXT NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "decisao" TEXT NOT NULL,
    "comentario" TEXT,
    CONSTRAINT "revisoes_projetoId_fkey" FOREIGN KEY ("projetoId") REFERENCES "projetos" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "revisoes_revisorId_fkey" FOREIGN KEY ("revisorId") REFERENCES "usuarios" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "validacoes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "escopo" TEXT NOT NULL,
    "modeloId" TEXT NOT NULL,
    "modeloVersao" TEXT NOT NULL,
    "validadoPor" TEXT NOT NULL,
    "validadoEm" DATETIME NOT NULL,
    "nota" TEXT
);

-- CreateTable
CREATE TABLE "feedbacks_passo" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projetoId" TEXT NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "passoId" TEXT NOT NULL,
    "texto" TEXT,
    CONSTRAINT "feedbacks_passo_projetoId_fkey" FOREIGN KEY ("projetoId") REFERENCES "projetos" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "pedidos_usuarioId_idx" ON "pedidos"("usuarioId");

-- CreateIndex
CREATE INDEX "pedidos_status_idx" ON "pedidos"("status");

-- CreateIndex
CREATE INDEX "imagens_enviadas_pedidoId_idx" ON "imagens_enviadas"("pedidoId");

-- CreateIndex
CREATE UNIQUE INDEX "respostas_questionario_pedidoId_key" ON "respostas_questionario"("pedidoId");

-- CreateIndex
CREATE UNIQUE INDEX "interpretacoes_ia_pedidoId_key" ON "interpretacoes_ia"("pedidoId");

-- CreateIndex
CREATE UNIQUE INDEX "projetos_pedidoId_key" ON "projetos"("pedidoId");

-- CreateIndex
CREATE INDEX "projetos_modeloId_modeloVersao_idx" ON "projetos"("modeloId", "modeloVersao");

-- CreateIndex
CREATE INDEX "projetos_hashVersao_idx" ON "projetos"("hashVersao");

-- CreateIndex
CREATE INDEX "revisoes_projetoId_idx" ON "revisoes"("projetoId");

-- CreateIndex
CREATE UNIQUE INDEX "validacoes_escopo_modeloId_modeloVersao_key" ON "validacoes"("escopo", "modeloId", "modeloVersao");

-- CreateIndex
CREATE INDEX "feedbacks_passo_projetoId_idx" ON "feedbacks_passo"("projetoId");
