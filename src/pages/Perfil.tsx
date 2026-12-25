import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import Tela from '../components/Tela.tsx'
import Voltar from '../components/Voltar.tsx'
import { db } from '../db.ts'
import { botaoPrincipal, campo } from '../estilos.ts'
import { lerPerfil, perfilValido, salvarPerfil } from '../perfil.ts'

export default function Perfil() {
  const [valores, setValores] = useState(() => {
    const p = lerPerfil()
    return { series: String(p.series), min: String(p.min), max: String(p.max) }
  })
  const [aviso, setAviso] = useState('')

  const ler = () => ({ series: Number(valores.series), min: Number(valores.min), max: Number(valores.max) })

  // Salva e, se pedido, troca séries e faixa de todos os treinos já montados.
  async function salvar(aplicar: boolean) {
    const perfil = ler()
    if (!perfilValido(perfil)) return setAviso('Confira: séries de 1 a 20 e faixa como 8 a 12.')
    try {
      salvarPerfil(perfil)
      if (aplicar)
        await db.treinos.toCollection().modify((treino) => {
          treino.itens = treino.itens.map((i) => ({ ...i, ...perfil }))
        })
      setAviso(aplicar ? 'Salvo e aplicado a todos os treinos.' : 'Salvo. Vale para os próximos exercícios.')
    } catch {
      setAviso('Não foi possível salvar. Tente de novo.')
    }
  }

  function enviar(evento: SubmitEvent) {
    evento.preventDefault()
    void salvar(false)
  }

  const numero = (chave: keyof typeof valores, rotulo: string) => (
    <label className="flex flex-col gap-1 text-sm text-suave">
      {rotulo}
      <input
        className={`${campo} text-center tabular-nums`}
        inputMode="numeric"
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
      <p className="mt-2 text-suave text-pretty">Sua faixa de repetições padrão. Ela já vem preenchida quando você adiciona um exercício a um treino.</p>
      <form onSubmit={enviar} className="mt-5 flex flex-col gap-4">
        <div className="grid grid-cols-3 gap-3">
          {numero('series', 'Séries')}
          {numero('min', 'Reps de')}
          {numero('max', 'até')}
        </div>
        <button type="submit" className={`${botaoPrincipal} shrink-0`}>
          Salvar
        </button>
        <button type="button" onClick={() => salvar(true)} className="min-h-12 shrink-0 rounded-full bg-superficie px-4 active:bg-borda">
          Salvar e aplicar a todos os treinos
        </button>
      </form>
      <p role="status" className="mt-4 min-h-6 text-center">
        {aviso}
      </p>
      <Link to="/backup" className="mt-4 flex min-h-11 shrink-0 items-center justify-center text-sm text-suave underline">
        Backup dos meus dados
      </Link>
      <Voltar texto="Voltar" />
    </Tela>
  )
}
