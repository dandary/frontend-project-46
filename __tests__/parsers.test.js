import { describe, expect, test } from '@jest/globals';
import parse, { supportedFormats } from '../src/parsers.js';
import GendiffError from '../src/errors.js';

describe('parse — чтение JSON и YAML', () => {
  test('поддерживаются json, yaml, yml', () => {
    expect(supportedFormats).toEqual(['json', 'yaml', 'yml']);
  });

  test('JSON', () => {
    expect(parse('{"a": 1, "b": [true, null]}', 'json')).toEqual({ a: 1, b: [true, null] });
  });

  test.each(['yaml', 'yml'])('YAML (.%s)', (format) => {
    expect(parse('a: 1\nb:\n  - true\n  - null\n', format)).toEqual({ a: 1, b: [true, null] });
  });

  test('пустой YAML — пустой объект', () => {
    expect(parse('', 'yml')).toEqual({});
  });

  test('JSON null — пустой объект', () => {
    expect(parse('null', 'json')).toEqual({});
  });

  test('неподдерживаемый формат', () => {
    expect(() => parse('a=1', 'ini', 'config.ini')).toThrow(
      new GendiffError('Unsupported file format ".ini" (config.ini). Supported: json, yaml, yml'),
    );
  });

  test('битый JSON — ошибка с именем файла и исходной причиной', () => {
    let error;
    try {
      parse('{ "a": ', 'json', 'bad.json');
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(GendiffError);
    expect(error.message).toMatch(/^Cannot parse bad\.json:/);
    expect(error.cause).toBeInstanceOf(SyntaxError);
  });

  test('битый YAML', () => {
    expect(() => parse('a: [1, 2', 'yaml', 'bad.yaml')).toThrow(/Cannot parse bad\.yaml/);
  });

  test.each([
    ['массив', '[1, 2]'],
    ['строка', '"text"'],
    ['число', '42'],
  ])('на верхнем уровне %s — ошибка', (_, content) => {
    expect(() => parse(content, 'json', 'x.json')).toThrow('x.json must contain an object at the top level');
  });
});
