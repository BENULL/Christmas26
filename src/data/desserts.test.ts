import test from 'node:test';
import assert from 'node:assert/strict';
import { DESSERTS, QUIZ_QUESTIONS, evaluateQuiz, type DessertId } from './desserts';

test('quiz questions have complete structure and options', () => {
  assert.equal(QUIZ_QUESTIONS.length, 4);
  for (const question of QUIZ_QUESTIONS) {
    assert.ok(question.options.length >= 4, `question ${question.id} needs 4 options`);
    for (const option of question.options) {
      assert.ok(option.label.length > 0);
      assert.ok(Object.keys(option.scores).length > 0);
    }
  }
});

test('evaluateQuiz returns deterministic valid scores and ranked list', () => {
  const answers = {
    'q1-energy': 'q1-c',
    'q2-coping': 'q2-a',
    'q3-boundary': 'q3-d',
    'q4-openness': 'q4-a',
  };
  const first = evaluateQuiz(answers);
  const second = evaluateQuiz(answers);

  assert.deepEqual(first, second);
  assert.equal(first.rankedIds.length, DESSERTS.length);
  assert.ok(first.matchPercent >= 76 && first.matchPercent <= 98);
  for (const val of Object.values(first.scores)) {
    assert.ok(val >= 0 && val <= 100);
  }
  assert.equal(first.rankedIds[0], first.dessert.id);
});

test('every dessert profile is reachable from distinct answer sets', () => {
  const reached = new Set<DessertId>();
  const [q1, q2, q3, q4] = QUIZ_QUESTIONS;

  for (const o1 of q1.options) {
    for (const o2 of q2.options) {
      for (const o3 of q3.options) {
        for (const o4 of q4.options) {
          const result = evaluateQuiz({
            [q1.id]: o1.id,
            [q2.id]: o2.id,
            [q3.id]: o3.id,
            [q4.id]: o4.id,
          });
          reached.add(result.dessert.id);
        }
      }
    }
  }

  for (const dessert of DESSERTS) {
    assert.ok(
      reached.has(dessert.id),
      `dessert ${dessert.id} should be reachable by at least one answer combination`,
    );
  }
});

test('partner references point to valid dessert profiles', () => {
  const ids = new Set(DESSERTS.map((d) => d.id));
  for (const dessert of DESSERTS) {
    assert.ok(ids.has(dessert.partnerId), `${dessert.id} partnerId invalid`);
    assert.notEqual(dessert.partnerId, dessert.id);
  }
});
