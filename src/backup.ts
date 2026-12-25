import { db, EQUIPAMENTOS, GRUPOS, type Exercicio, type Hiit, type Peso, type Sessao, type Treino } from './db.ts'
import { lerPerfil, perfilValido, salvarPerfil, type Perfil } from './perfil.ts'

type Backup = {
  app: 'fichafit'
  versao: 1
  exercicios: Exercicio[]
  treinos: Treino[]
  sessoes: Sessao[]
  hiit?: Hiit[] // arquivos antigos não têm
  perfil?: Perfil
  pesos?: Peso[]
  imagens: { exercicioId: number; dados: string }[] // imagem em texto (data URL)
}

const paraTexto = (arquivo: Blob) =>
  new Promise<string>((resolver, falhar) => {
    const leitor = new FileReader()
    leitor.onload = () => resolver(String(leitor.result))
    leitor.onerror = () => falhar(leitor.error)
    leitor.readAsDataURL(arquivo)
  })

// Junta só o que é seu: a biblioteca volta sozinha em qualquer aparelho.
export async function exportar(): Promise<Blob> {
  const [treinos, sessoes, imagens, todos, hiit, pesos] = await Promise.all([
    db.treinos.toArray(),
    db.sessoes.toArray(),
    db.imagens.toArray(),
    db.exercicios.toArray(),
    db.hiit.toArray(),
    db.pesos.toArray(),
  ])
  const usados = new Set([
    ...treinos.flatMap((t) => t.itens.map((i) => i.exercicioId)),
    ...sessoes.flatMap((s) => s.itens.map((i) => i.exercicioId)),
    ...imagens.map((i) => i.exercicioId),
  ])
  const backup: Backup = {
    app: 'fichafit',
    versao: 1,
    exercicios: todos.filter((e) => !e.slug || e.observacoes || usados.has(e.id)),
    treinos,
    sessoes,
    hiit,
    perfil: lerPerfil(),
    pesos,
    imagens: await Promise.all(imagens.map(async (i) => ({ exercicioId: i.exercicioId, dados: await paraTexto(i.arquivo) }))),
  }
  return new Blob([JSON.stringify(backup)], { type: 'application/json' })
}

// Confere o arquivo antes de mexer em qualquer dado.
export function lerBackup(texto: string): Backup {
  const b = JSON.parse(texto) as Backup
  const listas = [b?.exercicios, b?.treinos, b?.sessoes, b?.imagens]
  const valido =
    b?.app === 'fichafit' &&
    b.versao === 1 &&
    listas.every(Array.isArray) &&
    b.exercicios.every((e) => typeof e.nome === 'string' && typeof e.id === 'number') &&
    b.treinos.every((t) => typeof t.nome === 'string' && Array.isArray(t.itens) && (t.dias === undefined || (Array.isArray(t.dias) && t.dias.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)))) &&
    b.sessoes.every((s) => typeof s.inicio === 'number' && typeof s.fim === 'number' && Array.isArray(s.itens) && s.itens.every((i) => Array.isArray(i.series))) &&
    (b.hiit === undefined || (Array.isArray(b.hiit) && b.hiit.every((h) => typeof h.inicio === 'number' && typeof h.duracao === 'number'))) &&
    (b.pesos === undefined || (Array.isArray(b.pesos) && b.pesos.every((p) => typeof p.semana === 'string' && typeof p.kg === 'number'))) &&
    b.imagens.every((i) => /^data:image\/(jpeg|png|gif|webp);base64,/.test(i.dados))
  if (!valido) throw new Error('arquivo inválido')
  return b
}

// Substitui treinos, histórico e imagens pelos do arquivo.
export async function importar(backup: Backup) {
  // converte as imagens antes: a transação não pode esperar por coisas de fora do banco
  const imagens = await Promise.all(
    backup.imagens.map(async (i) => ({ exercicioId: i.exercicioId, arquivo: await (await fetch(i.dados)).blob() })),
  )

  await db.transaction('rw', [db.exercicios, db.treinos, db.sessoes, db.imagens, db.hiit, db.pesos], async () => {
    // Os números (id) podem ser outros neste aparelho, então criamos um "de → para".
    const novoId = new Map<number, number>()
    const meus = await db.exercicios.filter((e) => !e.slug).toArray()

    for (const e of backup.exercicios) {
      const existente = e.slug
        ? await db.exercicios.where('slug').equals(e.slug).first()
        : meus.find((m) => m.nome.toLowerCase() === e.nome.toLowerCase())
      if (existente) {
        await db.exercicios.update(existente.id, { observacoes: e.observacoes ?? '' })
        novoId.set(e.id, existente.id)
      } else {
        const id = await db.exercicios.add({
          nome: e.nome,
          grupo: GRUPOS.includes(e.grupo) ? e.grupo : 'Outro',
          equipamento: EQUIPAMENTOS.includes(e.equipamento) ? e.equipamento : 'Outro',
          observacoes: e.observacoes ?? '',
          ...(e.slug ? { slug: e.slug, movimento: e.movimento } : {}),
        } as Exercicio)
        novoId.set(e.id, id)
      }
    }

    const trocar = <T extends { exercicioId: number }>(item: T): T => ({ ...item, exercicioId: novoId.get(item.exercicioId) ?? -1 })

    await Promise.all([db.treinos.clear(), db.sessoes.clear(), db.imagens.clear(), db.hiit.clear(), db.pesos.clear()])
    await db.hiit.bulkAdd(backup.hiit ?? [])
    await db.pesos.bulkAdd(backup.pesos ?? [])
    await db.treinos.bulkAdd(backup.treinos.map((t) => ({ ...t, itens: t.itens.map(trocar) })))
    await db.sessoes.bulkAdd(backup.sessoes.map((s) => ({ ...s, itens: s.itens.map(trocar) })))
    await db.imagens.bulkPut(imagens.map(trocar).filter((i) => i.exercicioId > 0))
  })
  if (perfilValido(backup.perfil)) salvarPerfil(backup.perfil)
}
