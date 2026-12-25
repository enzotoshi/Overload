// Os nomes da biblioteca são em inglês. Estes apelidos deixam buscar em português.
const APELIDOS: Record<string, string[]> = {
  'supino': ['bench press', 'chest press'],
  'agachamento': ['squat'],
  'levantamento terra': ['deadlift'],
  'terra': ['deadlift'],
  'remada': ['row'],
  'rosca': ['curl'],
  'puxada': ['pulldown', 'pull down'],
  'barra fixa': ['pull up', 'pullup', 'chin up'],
  'desenvolvimento': ['shoulder press', 'military press', 'overhead press'],
  'elevacao lateral': ['lateral raise', 'side lateral'],
  'elevacao frontal': ['front raise'],
  'elevacao pelvica': ['hip thrust', 'glute bridge'],
  'crucifixo': ['fly', 'flye'],
  'voador': ['butterfly', 'pec deck'],
  'encolhimento': ['shrug'],
  'triceps testa': ['skull', 'lying triceps'],
  'flexao': ['push up', 'pushup'],
  'paralelas': ['dips'],
  'mergulho': ['dips'],
  'afundo': ['lunge', 'split squat'],
  'cadeira extensora': ['leg extension'],
  'mesa flexora': ['leg curl'],
  'panturrilha': ['calf'],
  'abdominal': ['crunch', 'sit up'],
  'prancha': ['plank'],
  'esteira': ['treadmill'],
  'bicicleta': ['bicycling', 'bike'],
}

// Tira acentos, maiúsculas e símbolos: "Elevação" vira "elevacao".
export const simplificar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

// Devolve uma função que responde: "este nome combina com o que foi digitado?"
export function criarFiltroDeNome(busca: string) {
  const digitado = simplificar(busca)

  // Cada tentativa é uma versão da busca: a original e as traduzidas.
  const tentativas = [digitado]
  for (const [apelido, traducoes] of Object.entries(APELIDOS)) {
    if (new RegExp(`\\b${apelido}\\b`).test(digitado)) {
      tentativas.push(...traducoes.map((t) => digitado.replace(apelido, t)))
    }
  }

  return (nome: string) => {
    const alvo = simplificar(nome)
    return tentativas.some((tentativa) => tentativa.split(' ').every((palavra) => alvo.includes(palavra)))
  }
}
