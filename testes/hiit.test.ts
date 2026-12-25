import assert from 'node:assert/strict'
import { test } from 'node:test'
import { duracaoTotal, faseEm, montarFases, relogio, tirosFeitos } from '../src/hiit.ts'

const fases = montarFases({ aquecimento: 60, forte: 30, leve: 90, rodadas: 2, volta: 0 })

test('monta aquecimento e rodadas, sem fases vazias', () => {
  assert.deepEqual(fases.map((f) => f.tipo), ['aquecimento', 'forte', 'leve', 'forte', 'leve'])
  assert.equal(duracaoTotal(fases), 300)
})

test('acha a fase pelo tempo decorrido', () => {
  assert.equal(faseEm(fases, 0)!.fase.tipo, 'aquecimento')
  assert.equal(faseEm(fases, 60)!.fase.tipo, 'forte')
  assert.equal(faseEm(fases, 89.5)!.resta, 1)
  assert.equal(faseEm(fases, 300), null)
})

test('conta tiros completos e formata o relógio', () => {
  assert.equal(tirosFeitos(fases, 89), 0)
  assert.equal(tirosFeitos(fases, 90), 1)
  assert.equal(tirosFeitos(fases, 300), 2)
  assert.equal(relogio(65), '1:05')
})
