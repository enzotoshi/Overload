import Tela from '../components/Tela.tsx'
import Voltar from '../components/Voltar.tsx'

const link = 'text-destaque-claro underline underline-offset-2'

export default function Creditos() {
  return (
    <Tela titulo="Créditos">
      <div className="mt-6 flex flex-col gap-4 text-pretty">
        <p>
          Nomes, músculos e a maioria das fotos:{' '}
          <a className={link} href="https://github.com/yuhonas/free-exercise-db">
            free-exercise-db
          </a>
          . Os textos são de domínio público. As fotos não têm licença clara; são carregadas do projeto original e usadas só neste app pessoal.
        </p>
        <p>
          Imagens do site{' '}
          <a className={link} href="https://wger.de">
            wger.de
          </a>
          , licença{' '}
          <a className={link} href="https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br">
            CC BY-SA 4.0
          </a>
          :
        </p>
        <ul className="list-disc pl-5">
          <li>Dumbbell Hip Thrust: AlucardEvil40</li>
          <li>Machine Lateral Raise: roneydya</li>
          <li>High Knees e Jumping Jacks: colaboradores do wger</li>
        </ul>
      </div>
      <Voltar texto="Voltar" />
    </Tela>
  )
}
