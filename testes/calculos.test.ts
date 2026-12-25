import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as c from '../src/calculos.ts'

const dia = (texto: string) => new Date(`${texto}T12:00:00`).getTime()

test('série sem repetições não conta; carga vazia vale 0', () => {
  assert.deepEqual(c.feitas([{ carga: 20, reps: null }, { carga: null, reps: 8 }]), [{ carga: 0, reps: 8 }])
})

test('sugere subir só quando todas as séries planejadas batem o topo', () => {
  const s = (reps: number) => ({ carga: 40, reps })
  assert.equal(c.sugestaoDeCarga([s(12), s(12), s(12)], 3, 12, 2.5), 42.5)
  assert.equal(c.sugestaoDeCarga([s(12), s(11), s(12)], 3, 12, 2.5), null)
  assert.equal(c.sugestaoDeCarga([s(12), s(12)], 3, 12, 2.5), null)
})

test('semana vai de segunda a domingo', () => {
  assert.equal(c.inicioDaSemana(dia('2026-12-27')), c.inicioDaSemana(dia('2026-12-21')))
  assert.notEqual(c.inicioDaSemana(dia('2026-12-28')), c.inicioDaSemana(dia('2026-12-27')))
})

test('compara esta semana com a passada', () => {
  const registros = [
    { data: dia('2026-12-15'), series: [{ carga: 40, reps: 10 }] },
    { data: dia('2026-12-22'), series: [{ carga: 42.5, reps: 8 }] },
  ]
  const atual = c.resumoDaSemana(registros, dia('2026-12-25'))!
  const anterior = c.resumoDaSemana(registros, dia('2026-12-25'), 1)!
  assert.equal(c.tendencia(atual.carga, anterior.carga), 'progrediu')
  assert.equal(c.tendencia(atual.reps, anterior.reps), 'regrediu')
  assert.equal(c.resumoDaSemana(registros, dia('2027-02-01')), null)
})

test('recordes e 1RM estimado', () => {
  const r = c.recordes([{ data: 0, series: [{ carga: 60, reps: 6 }, { carga: 60, reps: 9 }, { carga: 40, reps: 20 }] }])
  assert.equal(r.maiorCarga, 60)
  assert.equal(r.umRM, 78)
  assert.deepEqual(r.porCarga, [[60, 9], [40, 20]])
})

test('lê número com vírgula', () => {
  assert.equal(c.lerNumero('22,5'), 22.5)
  assert.equal(c.lerNumero(''), null)
  assert.equal(c.lerNumero('-1'), null)
})
