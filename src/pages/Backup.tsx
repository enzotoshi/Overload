import { Download, Upload } from 'lucide-react'
import { useState, type ChangeEvent } from 'react'
import { exportar, importar, lerBackup } from '../backup.ts'
import Tela from '../components/Tela.tsx'
import Voltar from '../components/Voltar.tsx'
import { botaoPrincipal } from '../estilos.ts'

export default function Backup() {
  const [aviso, setAviso] = useState('')
  const [escolhido, setEscolhido] = useState<ReturnType<typeof lerBackup> | null>(null)
  const [ocupado, setOcupado] = useState(false)

  async function baixar() {
    try {
      const url = URL.createObjectURL(await exportar())
      const link = document.createElement('a')
      link.href = url
      link.download = `fichafit-backup-${new Date().toLocaleDateString('sv-SE')}.json`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      setAviso('Arquivo gerado. Guarde-o fora do celular (Drive, e-mail).')
    } catch {
      setAviso('Não foi possível gerar o arquivo. Tente de novo.')
    }
  }

  async function escolher(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0]
    evento.target.value = ''
    if (!arquivo) return
    try {
      setEscolhido(lerBackup(await arquivo.text()))
      setAviso('')
    } catch {
      setEscolhido(null)
      setAviso('Esse arquivo não é um backup do FichaFit.')
    }
  }

  async function restaurar() {
    if (!escolhido) return
    setOcupado(true)
    try {
      await importar(escolhido)
      setAviso('Backup restaurado.')
      setEscolhido(null)
    } catch {
      setAviso('Não foi possível restaurar. Nada foi alterado.')
    }
    setOcupado(false)
  }

  return (
    <Tela titulo="Backup">
      <p className="mt-2 text-suave text-pretty">
        Seus treinos ficam só neste navegador. Exporte um arquivo de vez em quando: se limpar os dados ou trocar de celular, é ele que traz tudo de volta.
      </p>
      <button type="button" onClick={baixar} className={`${botaoPrincipal} mt-6 shrink-0`}>
        <Download aria-hidden="true" size={20} />
        Exportar meus dados
      </button>
      <label className="mt-3 flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-superficie focus-within:outline-2 focus-within:outline-destaque-claro active:bg-borda">
        <Upload aria-hidden="true" size={20} />
        Importar um arquivo
        <input type="file" accept="application/json,.json" onChange={escolher} className="sr-only" />
      </label>

      {escolhido && (
        <div className="mt-4 rounded-2xl border border-borda p-4">
          <p>
            O arquivo tem {escolhido.treinos.length} treino(s) e {escolhido.sessoes.length} sessão(ões). Importar substitui os treinos, o histórico (com o HIIT), o peso, o perfil e as imagens atuais.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setEscolhido(null)} className="h-12 rounded-full bg-superficie active:bg-borda">
              Cancelar
            </button>
            <button type="button" onClick={restaurar} disabled={ocupado} className="h-12 rounded-full bg-erro font-semibold text-fundo disabled:opacity-60">
              Substituir
            </button>
          </div>
        </div>
      )}
      <p role="status" className="mt-4 min-h-6 text-center">
        {aviso}
      </p>
      <Voltar texto="Voltar" />
    </Tela>
  )
}
