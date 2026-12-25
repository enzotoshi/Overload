import { Camera, User } from 'lucide-react'
import { useState, type ChangeEvent, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import Tela from '../components/Tela.tsx'
import Voltar from '../components/Voltar.tsx'
import { botaoPrincipal, campo } from '../estilos.ts'
import { reduzirFoto } from '../foto.ts'
import { lerPerfil, perfilValido, salvarPerfil, type Perfil as Dados } from '../perfil.ts'

export default function Perfil() {
  const [foto, setFoto] = useState(() => lerPerfil().foto)
  const [valores, setValores] = useState(() => {
    const p = lerPerfil()
    return {
      nome: p.nome ?? '',
      objetivo: p.objetivo ?? '',
      altura: p.altura ? String(p.altura) : '',
      series: String(p.series),
      min: String(p.min),
      max: String(p.max),
    }
  })
  const [aviso, setAviso] = useState('')

  function guardar(perfil: Dados, mensagem: string) {
    try {
      salvarPerfil(perfil)
      setAviso(mensagem)
    } catch {
      setAviso('Não foi possível salvar. Talvez falte espaço no aparelho.')
    }
  }

  // A foto é salva na hora; o resto, no botão Salvar.
  async function escolherFoto(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0]
    evento.target.value = ''
    if (!arquivo) return
    try {
      const nova = await reduzirFoto(arquivo)
      setFoto(nova)
      guardar({ ...lerPerfil(), foto: nova }, 'Foto salva.')
    } catch {
      setAviso('Não foi possível abrir essa imagem. Tente uma JPG ou PNG.')
    }
  }

  function removerFoto() {
    setFoto(undefined)
    guardar({ ...lerPerfil(), foto: undefined }, 'Foto removida.')
  }

  function salvar(evento: SubmitEvent) {
    evento.preventDefault()
    const perfil = {
      foto,
      nome: valores.nome.trim(),
      objetivo: valores.objetivo.trim(),
      altura: valores.altura.trim() ? Number(valores.altura) : undefined,
      series: Number(valores.series),
      min: Number(valores.min),
      max: Number(valores.max),
    }
    if (!perfilValido(perfil)) return setAviso('Confira: altura em cm (como 175), séries de 1 a 20 e faixa como 8 a 12.')
    guardar(perfil, 'Perfil salvo.')
  }

  const entrada = (chave: keyof typeof valores, rotulo: string, extra: { inputMode?: 'numeric'; maxLength?: number; placeholder?: string } = {}) => (
    <label className="flex flex-col gap-1 text-sm text-suave">
      {rotulo}
      <input
        className={`${campo} text-base ${extra.inputMode ? 'text-center tabular-nums' : ''}`}
        {...extra}
        value={valores[chave]}
        onChange={(e) => {
          setValores({ ...valores, [chave]: e.target.value })
          setAviso('')
        }}
      />
    </label>
  )

  return (
    <Tela titulo="Perfil">
      <div className="mt-4 flex shrink-0 flex-col items-center gap-2">
        <label className="relative cursor-pointer rounded-full focus-within:outline-2 focus-within:outline-destaque-claro">
          <span className="flex size-28 items-center justify-center overflow-hidden rounded-full bg-superficie">
            {foto ? <img src={foto} alt="Sua foto" className="size-full object-cover" /> : <User aria-hidden="true" size={48} className="text-suave" />}
          </span>
          <span className="absolute right-0 bottom-0 flex size-10 items-center justify-center rounded-full bg-destaque text-white">
            <Camera aria-hidden="true" size={20} />
          </span>
          <input type="file" accept="image/*" onChange={escolherFoto} aria-label="Escolher foto" className="sr-only" />
        </label>
        {foto && (
          <button type="button" onClick={removerFoto} className="min-h-11 rounded-full px-4 text-sm text-suave active:bg-borda">
            Remover foto
          </button>
        )}
      </div>

      <form onSubmit={salvar} className="mt-3 flex flex-col gap-4">
        {entrada('nome', 'Nome', { maxLength: 40, placeholder: 'Como quer ser chamado' })}
        {entrada('objetivo', 'Objetivo', { maxLength: 60, placeholder: 'Ex.: ganhar massa' })}
        {entrada('altura', 'Altura (cm)', { inputMode: 'numeric' })}
        <h2 className="mt-2 font-semibold">Séries e repetições</h2>
        <div className="grid grid-cols-3 gap-3">
          {entrada('series', 'Séries', { inputMode: 'numeric' })}
          {entrada('min', 'Reps de', { inputMode: 'numeric' })}
          {entrada('max', 'até', { inputMode: 'numeric' })}
        </div>
        <p className="text-sm text-suave text-pretty">A faixa de repetições vale para todos os treinos. As séries são o padrão de cada exercício novo.</p>
        <button type="submit" className={`${botaoPrincipal} shrink-0`}>
          Salvar
        </button>
      </form>
      <p role="status" className="mt-4 min-h-6 text-center">
        {aviso}
      </p>
      <Link to="/backup" className="mt-2 flex min-h-11 shrink-0 items-center justify-center text-sm text-suave underline">
        Backup dos meus dados
      </Link>
      <Voltar texto="Voltar" />
    </Tela>
  )
}
