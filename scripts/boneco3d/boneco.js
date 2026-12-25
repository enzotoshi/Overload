import * as THREE from 'three'

const grupo = new URLSearchParams(location.search).get('grupo') ?? 'outro'
const ativo = (...nomes) => nomes.includes(grupo)
const LADO = 480

const branco = new THREE.MeshStandardMaterial({ color: '#d9d9dc', roughness: 0.62 })
const destaque = new THREE.MeshStandardMaterial({ color: '#861b2d', roughness: 0.5 })
const ferro = new THREE.MeshStandardMaterial({ color: '#2b2d31', roughness: 0.38, metalness: 0.55 })
const aco = new THREE.MeshStandardMaterial({ color: '#8d9096', roughness: 0.3, metalness: 0.8 })

const cena = new THREE.Scene()
cena.background = new THREE.Color('#e9e9eb')
const v = (x, y, z) => new THREE.Vector3(x, y, z)

function por(geometria, material, posicao, escala) {
  const peca = new THREE.Mesh(geometria, material)
  peca.position.copy(posicao)
  if (escala) peca.scale.copy(escala)
  peca.castShadow = true
  peca.receiveShadow = true
  cena.add(peca)
  return peca
}
const bola = (raio, material, posicao, escala) => por(new THREE.SphereGeometry(raio, 48, 32), material, posicao, escala)

// Um membro: tronco de cone com uma bola em cada ponta.
function membro(a, b, raioA, raioB, material) {
  const direcao = b.clone().sub(a)
  const meio = a.clone().add(b).multiplyScalar(0.5)
  const tubo = por(new THREE.CylinderGeometry(raioB, raioA, direcao.length(), 40, 1, true), material, meio)
  tubo.quaternion.setFromUnitVectors(v(0, 1, 0), direcao.normalize())
  bola(raioA, material, a)
  bola(raioB, material, b)
}

// Cabeça, pescoço e tronco
bola(1.2, branco, v(0, 8.35, 0))
membro(v(0, 6.7, 0), v(0, 7.3, 0), 0.34, 0.3, branco)
const perfil = [[0.01, 3.35], [0.62, 3.45], [0.86, 3.95], [0.76, 4.7], [0.86, 5.5], [0.98, 6.15], [0.82, 6.6], [0.45, 6.9], [0.01, 7]]
const curva = new THREE.SplineCurve(perfil.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(60)
por(new THREE.LatheGeometry(curva, 64), branco, v(0, 0, 0), v(1, 1, 0.72))

for (const s of [-1, 1]) {
  // Pernas e pés
  const quadril = v(0.44 * s, 3.65, 0)
  const joelho = v(0.58 * s, 2.05, 0.04)
  const tornozelo = v(0.68 * s, 0.5, 0)
  membro(quadril, joelho, 0.47, 0.34, ativo('pernas', 'cardio') ? destaque : branco)
  membro(joelho, tornozelo, 0.34, 0.27, ativo('panturrilhas', 'cardio') ? destaque : branco)
  bola(1, branco, v(0.72 * s, 0.26, 0.28), v(0.43, 0.3, 0.68))

  // Braços e mãos
  const ombro = v(1.08 * s, 6.15, 0)
  const cotovelo = v(1.45 * s, 4.9, 0.08)
  const punho = v(1.4 * s, 3.9, 0.82)
  membro(ombro, cotovelo, 0.33, 0.25, branco)
  membro(cotovelo, punho, 0.27, 0.19, ativo('antebraco') ? destaque : branco)
  bola(0.29, branco, v(1.4 * s, 3.74, 0.95))
  bola(ativo('ombros') ? 0.41 : 0.35, ativo('ombros') ? destaque : branco, ombro)

  // Músculos que aparecem como "volumes" sobre o corpo
  const frente = v(0, 0, 0.13)
  const atras = v(0, 0, -0.13)
  const noBraco = (desvio) => membro(ombro.clone().lerp(cotovelo, 0.3).add(desvio), ombro.clone().lerp(cotovelo, 0.8).add(desvio), 0.27, 0.22, destaque)
  if (ativo('biceps')) noBraco(frente)
  if (ativo('triceps')) noBraco(atras)
  if (ativo('peito', 'cardio')) bola(1, destaque, v(0.4 * s, 5.8, 0.49), v(0.5, 0.42, 0.26))
  if (ativo('abdomen')) for (const y of [4.25, 4.68, 5.11]) bola(1, destaque, v(0.2 * s, y, 0.52), v(0.19, 0.19, 0.12))
  if (ativo('costas')) bola(1, destaque, v(0.38 * s, 5.35, -0.48), v(0.4, 0.88, 0.24)).rotation.z = -0.3 * s
  if (ativo('trapezio')) bola(1, destaque, v(0.34 * s, 6.55, -0.38), v(0.5, 0.34, 0.3))
  if (ativo('gluteos')) bola(0.46, destaque, v(0.37 * s, 3.75, -0.38))
}

// O que o boneco segura depende do equipamento do exercício.
const equipamento = new URLSearchParams(location.search).get('equipamento') ?? 'barra'
const preto = new THREE.MeshStandardMaterial({ color: '#3a3d43', roughness: 0.5, metalness: 0.4 })
const faixa = new THREE.MeshStandardMaterial({ color: '#4a4d55', roughness: 0.6 })

// cilindro deitado no eixo x
const cilindro = (raio, largura, material, posicao) => {
  const peca = por(new THREE.CylinderGeometry(raio, raio, largura, 48), material, posicao)
  peca.rotation.z = Math.PI / 2
}
// vara reta de um ponto a outro
const vara = (a, b, raio, material) => {
  const direcao = b.clone().sub(a)
  const peca = por(new THREE.CylinderGeometry(raio, raio, direcao.length(), 24), material, a.clone().add(b).multiplyScalar(0.5))
  peca.quaternion.setFromUnitVectors(v(0, 1, 0), direcao.normalize())
}
const barra = () => {
  cilindro(0.085, 6.6, aco, v(0, 3.74, 1.02))
  for (const s of [-1, 1]) {
    cilindro(0.95, 0.26, ferro, v(2.35 * s, 3.74, 1.02))
    cilindro(0.72, 0.22, ferro, v(2.61 * s, 3.74, 1.02))
    cilindro(0.5, 0.2, ferro, v(2.83 * s, 3.74, 1.02))
    cilindro(0.2, 0.18, aco, v(3.03 * s, 3.74, 1.02))
  }
}
const mao = (s) => v(1.4 * s, 3.74, 0.98)

if (equipamento === 'barra') barra()

if (equipamento === 'smith') {
  barra()
  for (const s of [-1, 1]) {
    vara(v(1.95 * s, 0, 1.02), v(1.95 * s, 9, 1.02), 0.13, preto)
    vara(v(1.95 * s, 0.12, -0.3), v(1.95 * s, 0.12, 2.3), 0.13, preto)
  }
  vara(v(-1.95, 9, 1.02), v(1.95, 9, 1.02), 0.13, preto)
}

if (equipamento === 'halter') {
  for (const s of [-1, 1]) {
    cilindro(0.1, 1.3, aco, mao(s))
    for (const lado of [-1, 1]) {
      cilindro(0.52, 0.26, ferro, mao(s).add(v(0.55 * lado, 0, 0)))
      cilindro(0.34, 0.16, ferro, mao(s).add(v(0.75 * lado, 0, 0)))
    }
  }
}

if (equipamento === 'kettlebell') {
  for (const s of [-1, 1]) {
    const alca = por(new THREE.TorusGeometry(0.36, 0.1, 20, 48), ferro, mao(s).add(v(0, -0.34, 0.05)))
    alca.rotation.y = 0.3 * s
    bola(0.62, ferro, mao(s).add(v(0, -1.02, 0.05)))
  }
}

if (equipamento === 'polia') {
  const x = -3.3
  vara(v(x, 0, 1.4), v(x, 8.6, 1.4), 0.2, preto)
  vara(v(x, 0.15, 0.2), v(x, 0.15, 2.6), 0.18, preto)
  for (let i = 0; i < 6; i++) por(new THREE.BoxGeometry(0.9, 0.3, 0.7), ferro, v(x, 0.6 + i * 0.36, 1.4))
  bola(0.3, aco, v(x + 0.25, 3, 1.4))
  cilindro(0.1, 3.3, aco, v(0, 3.74, 1.02))
  vara(v(x + 0.25, 3, 1.4), v(-1.65, 3.74, 1.02), 0.045, preto)
}

if (equipamento === 'maquina') {
  for (const s of [-1, 1]) {
    vara(v(2.5 * s, 0, -0.9), v(2.5 * s, 5.2, -0.9), 0.2, preto)
    vara(v(2.5 * s, 0.15, -1.6), v(2.5 * s, 0.15, 1.6), 0.18, preto)
    vara(v(2.5 * s, 4.9, -0.9), mao(s).add(v(0.45 * s, 0, 0)), 0.14, aco)
    cilindro(0.16, 1, ferro, mao(s).add(v(0.1 * s, 0, 0)))
    cilindro(0.75, 0.25, ferro, v(2.85 * s, 4.9, -0.9))
  }
  vara(v(-2.5, 5.2, -0.9), v(2.5, 5.2, -0.9), 0.16, preto)
}

if (equipamento === 'elastico') {
  for (const s of [-1, 1]) {
    vara(v(0.75 * s, 0.35, 0.95), mao(s), 0.09, faixa)
    cilindro(0.13, 0.55, ferro, mao(s))
  }
  vara(v(-0.75, 0.35, 0.95), v(0.75, 0.35, 0.95), 0.09, faixa)
}

// Chão que só mostra a sombra
const chao = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.13 }))
chao.rotation.x = -Math.PI / 2
chao.receiveShadow = true
cena.add(chao)

// Músculos das costas são vistos por trás
const deCostas = ativo('costas', 'trapezio', 'triceps', 'gluteos', 'panturrilhas')
const angulo = THREE.MathUtils.degToRad(deCostas ? 180 + 28 : 28)

cena.add(new THREE.HemisphereLight('#ffffff', '#a9a9b0', 2))
const sol = new THREE.DirectionalLight('#ffffff', 1.5)
sol.position.set(Math.sin(angulo - 0.7) * 10, 16, Math.cos(angulo - 0.7) * 10)
sol.castShadow = true
sol.shadow.mapSize.set(2048, 2048)
sol.shadow.radius = 8
Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 10, bottom: -8 })
sol.shadow.bias = -0.0005
sol.shadow.normalBias = 0.05
cena.add(sol)

const camera = new THREE.PerspectiveCamera(20.5, 1, 0.1, 100)
camera.position.set(Math.sin(angulo) * 28, 9, Math.cos(angulo) * 28)
camera.lookAt(0, 4.55, 0)

const desenhista = new THREE.WebGLRenderer({ antialias: true })
desenhista.setPixelRatio(1)
desenhista.setSize(LADO, LADO)
desenhista.shadowMap.enabled = true
desenhista.shadowMap.type = THREE.PCFShadowMap
document.body.append(desenhista.domElement)
desenhista.render(cena, camera)
document.title = `pronto ${grupo} ${equipamento}`
