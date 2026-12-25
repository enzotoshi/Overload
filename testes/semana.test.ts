import assert from 'node:assert/strict'
import { test } from 'node:test'
import { datasDaSemana, hoje } from '../src/semana.ts'

test('a semana começa na segunda e atravessa o ano', () => {
  const sexta = new Date(2027, 0, 1)
  assert.equal(hoje(sexta), 4)
  assert.deepEqual(datasDaSemana(sexta).map((d) => d.getDate()), [28, 29, 30, 31, 1, 2, 3])
})

test('domingo é o último dia', () => {
  assert.equal(hoje(new Date(2026, 11, 27)), 6)
})
