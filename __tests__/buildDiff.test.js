import { describe, expect, test } from '@jest/globals';
import buildDiff from '../src/buildDiff.js';

describe('buildDiff — дерево различий', () => {
  test('пустые объекты — пустое дерево', () => {
    expect(buildDiff({}, {})).toEqual([]);
  });

  test('все пять типов узлов', () => {
    const before = {
      same: 1, removed: 2, changed: 'a', nested: { x: 1 },
    };
    const after = {
      same: 1, added: 3, changed: 'b', nested: { x: 2 },
    };
    expect(buildDiff(before, after)).toEqual([
      { status: 'added', key: 'added', value: 3 },
      {
        status: 'changed', key: 'changed', value1: 'a', value2: 'b',
      },
      {
        status: 'nested',
        key: 'nested',
        children: [{
          status: 'changed', key: 'x', value1: 1, value2: 2,
        }],
      },
      { status: 'deleted', key: 'removed', value: 2 },
      { status: 'unchanged', key: 'same', value: 1 },
    ]);
  });

  test('ключи отсортированы по алфавиту', () => {
    const keys = buildDiff({ b: 1, a: 1 }, { c: 1 }).map((node) => node.key);
    expect(keys).toEqual(['a', 'b', 'c']);
  });

  test('объект заменён примитивом — это changed, а не nested', () => {
    expect(buildDiff({ k: { a: 1 } }, { k: 'text' })).toEqual([
      {
        status: 'changed', key: 'k', value1: { a: 1 }, value2: 'text',
      },
    ]);
  });

  test('null и объект — changed', () => {
    expect(buildDiff({ k: null }, { k: {} })[0].status).toBe('changed');
  });

  test.each([
    ['одинаковые массивы', [1, 2], [1, 2], 'unchanged'],
    ['другой порядок элементов', [1, 2], [2, 1], 'changed'],
    ['массив и объект', [1], { 0: 1 }, 'changed'],
    ['вложенные массивы', [[1], [2]], [[1], [2]], 'unchanged'],
  ])('массивы: %s → %s', (_, value1, value2, status) => {
    expect(buildDiff({ k: value1 }, { k: value2 })[0].status).toBe(status);
  });

  test.each([
    ['0 и false', 0, false],
    ['пустая строка и null', '', null],
    ['число и строка', 1, '1'],
  ])('строгое сравнение: %s — changed', (_, value1, value2) => {
    expect(buildDiff({ k: value1 }, { k: value2 })[0].status).toBe('changed');
  });

  test('ключ со значением undefined/null всё равно считается существующим', () => {
    expect(buildDiff({ k: null }, {})).toEqual([{ status: 'deleted', key: 'k', value: null }]);
  });

  test('ключи-свойства прототипа (toString) не путаются с данными', () => {
    expect(buildDiff({}, { toString: 1 })).toEqual([{ status: 'added', key: 'toString', value: 1 }]);
  });

  test('исходные объекты не изменяются', () => {
    const before = { a: { b: 1 } };
    const after = { a: { b: 2 } };
    const snapshot = JSON.stringify([before, after]);
    buildDiff(before, after);
    expect(JSON.stringify([before, after])).toBe(snapshot);
  });
});
