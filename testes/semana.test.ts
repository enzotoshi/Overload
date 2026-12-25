import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chaveDaSemana, datasDaSemana, hoje, trocarDia } from '../src/semana.ts'

test('a semana começa na segunda e atravessa o ano', () => {
  const sexta = new Date(2027, 0, 1)
  assert.equal(hoje(sexta), 4)
  assert.deepEqual(datasDaSemana(sexta).map((d) => d.getDate()), [28, 29, 30, 31, 1, 2, 3])
})

test('domingo é o último dia', () => {
  assert.equal(hoje(new Date(2026, 11, 27)), 6)
})

test('a chave da semana é a segunda-feira', () => {
  assert.equal(chaveDaSemana(new Date(2027, 0, 1)), '2026-12-28')
})

test('trocar o treino do dia mexe só no que muda', () => {
  const treinos = [{ id: 1, dias: [0, 2] }, { id: 2 }, { id: 3, dias: [4] }]
  assert.deepEqual(trocarDia(treinos, 2, 2), [{ id: 1, dias: [0] }, { id: 2, dias: [2] }])
  assert.deepEqual(trocarDia(treinos, 4, null), [{ id: 3, dias: [] }])
  // escolher o treino de sexta para a terça o tira da sexta
  assert.deepEqual(trocarDia(treinos, 1, 3), [{ id: 3, dias: [1] }])
})
