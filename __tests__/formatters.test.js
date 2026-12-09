import { describe, expect, test } from '@jest/globals';
import format, { formatNames } from '../src/formatters/index.js';
import stylish from '../src/formatters/stylish.js';
import plain from '../src/formatters/plain.js';
import json from '../src/formatters/json.js';
import buildDiff from '../src/buildDiff.js';

const tree = buildDiff(
  {
    keep: 'x', gone: { deep: true }, edit: 1, box: { inner: 'a' },
  },
  {
    keep: 'x', added: null, edit: '1', box: { inner: 'b' },
  },
);

describe('formatters', () => {
  test('доступны stylish, plain, json', () => {
    expect(formatNames).toEqual(['stylish', 'plain', 'json']);
  });

  test('stylish: отступы, знаки, вложенные значения', () => {
    expect(stylish(tree)).toBe([
      '{',
      '  + added: null',
      '    box: {',
      '      - inner: a',
      '      + inner: b',
      '    }',
      '  - edit: 1',
      '  + edit: 1',
      '  - gone: {',
      '        deep: true',
      '    }',
      '    keep: x',
      '}',
    ].join('\n'));
  });

  test('stylish: пустое дерево', () => {
    expect(stylish([])).toBe('{\n}');
  });

  test('stylish: неизвестный тип узла — ошибка, а не тихий пропуск', () => {
    expect(() => stylish([{ status: 'moved', key: 'k' }])).toThrow('Unknown node status: moved');
  });

  test('plain: только изменения, строки в кавычках, объекты — [complex value]', () => {
    expect(plain(tree)).toBe([
      "Property 'added' was added with value: null",
      "Property 'box.inner' was updated. From 'a' to 'b'",
      "Property 'edit' was updated. From 1 to '1'",
      "Property 'gone' was removed",
    ].join('\n'));
  });

  test('plain: unchanged и неизвестные узлы не выводятся', () => {
    expect(plain([{ status: 'unchanged', key: 'a', value: 1 }])).toBe('');
  });

  test('json: дерево восстанавливается без потерь', () => {
    expect(JSON.parse(json(tree))).toEqual(tree);
  });

  test('format: выбор форматтера по имени', () => {
    expect(format(tree, 'plain')).toBe(plain(tree));
    expect(() => format(tree, 'yaml')).toThrow('Unknown output format "yaml". Available: stylish, plain, json');
  });
});
