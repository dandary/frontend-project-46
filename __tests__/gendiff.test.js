import { describe, expect, test } from '@jest/globals';
import genDiff, { GendiffError } from '../src/index.js';
import { getFixturePath, readFixture } from './helpers.js';

const pairs = [
  ['file1.json', 'file2.json'],
  ['file1.yml', 'file2.yaml'],
  ['file1.json', 'file2.yaml'],
  ['file1.yml', 'file2.json'],
];

describe('genDiff — сравнение файлов целиком', () => {
  describe.each(pairs)('%s ↔ %s', (name1, name2) => {
    const file1 = getFixturePath(name1);
    const file2 = getFixturePath(name2);

    test('по умолчанию — stylish', () => {
      expect(genDiff(file1, file2)).toBe(readFixture('expected_stylish.txt'));
    });

    test.each(['stylish', 'plain', 'json'])('формат %s', (format) => {
      expect(genDiff(file1, file2, format)).toBe(readFixture(`expected_${format}.txt`));
    });
  });

  test('json-вывод — валидный JSON', () => {
    const output = genDiff(getFixturePath('file1.json'), getFixturePath('file2.json'), 'json');
    expect(() => JSON.parse(output)).not.toThrow();
  });

  test('одинаковые файлы: в plain нет изменений', () => {
    const file = getFixturePath('file1.json');
    expect(genDiff(file, file, 'plain')).toBe('');
  });

  test('относительные пути считаются от текущей папки', () => {
    expect(genDiff('__fixtures__/file1.json', '__fixtures__/file2.json'))
      .toBe(readFixture('expected_stylish.txt'));
  });

  test('расширение в верхнем регистре (.YAML) распознаётся', () => {
    expect(genDiff(getFixturePath('upper.YAML'), getFixturePath('empty.yml'), 'plain'))
      .toBe("Property 'key' was removed");
  });

  test('массивы сравниваются как значения, а не как объекты', () => {
    expect(genDiff(getFixturePath('arrays1.json'), getFixturePath('arrays2.yml'), 'plain')).toBe([
      "Property 'ports' was updated. From [complex value] to [complex value]",
      "Property 'tags' was updated. From [complex value] to [complex value]",
    ].join('\n'));
    expect(genDiff(getFixturePath('arrays1.json'), getFixturePath('arrays2.yml'))).toBe([
      '{',
      '    matrix: [[1, 2], [3]]',
      '  - ports: [80, 443]',
      '  + ports: [443, 80]',
      '    same: [1, 2, 3]',
      '  - tags: [a, b]',
      '  + tags: [a, c]',
      '}',
    ].join('\n'));
  });

  describe('ошибки — понятным текстом', () => {
    const cases = [
      ['файл не найден', 'missing.json', 'file1.json', /Cannot read .*missing\.json: file not found/],
      ['битый JSON', 'invalid.json', 'file1.json', /Cannot parse .*invalid\.json/],
      ['неподдерживаемый формат', 'config.ini', 'file1.json', /Unsupported file format "\.ini"/],
      ['массив вместо объекта', 'list.json', 'file1.json', /must contain an object/],
    ];

    test.each(cases)('%s', (_, name1, name2, message) => {
      const run = () => genDiff(getFixturePath(name1), getFixturePath(name2));
      expect(run).toThrow(GendiffError);
      expect(run).toThrow(message);
    });

    test('вместо файла передана папка — причина из системы', () => {
      expect(() => genDiff(getFixturePath(''), getFixturePath('file1.json')))
        .toThrow(/Cannot read .*: EISDIR/);
    });

    test('неизвестный формат вывода', () => {
      const file = getFixturePath('file1.json');
      expect(() => genDiff(file, file, 'xml')).toThrow('Unknown output format "xml"');
    });
  });
});
