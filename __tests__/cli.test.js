import { describe, expect, test } from '@jest/globals';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { getFixturePath, readFixture } from './helpers.js';

const bin = fileURLToPath(new URL('../bin/gendiff.js', import.meta.url));
const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf-8'));

const run = (...args) => {
  const { stdout, stderr, status } = spawnSync(process.execPath, [bin, ...args], { encoding: 'utf-8' });
  return { stdout: stdout.trim(), stderr: stderr.trim(), status };
};

const file1 = getFixturePath('file1.json');
const file2 = getFixturePath('file2.yaml');

describe('CLI gendiff', () => {
  test('выводит разницу в stylish и завершается с кодом 0', () => {
    const { stdout, status } = run(file1, file2);
    expect(status).toBe(0);
    expect(stdout).toBe(readFixture('expected_stylish.txt'));
  });

  test.each(['plain', 'json'])('-f %s', (format) => {
    expect(run('-f', format, file1, file2).stdout).toBe(readFixture(`expected_${format}.txt`));
  });

  test('--format plain (длинная форма)', () => {
    expect(run('--format', 'plain', file1, file2).stdout).toBe(readFixture('expected_plain.txt'));
  });

  test('--version берётся из package.json', () => {
    expect(run('--version').stdout).toBe(version);
  });

  test('--help описывает аргументы и форматы', () => {
    const { stdout } = run('--help');
    expect(stdout).toContain('Usage: gendiff [options] <filepath1> <filepath2>');
    expect(stdout).toContain('"stylish", "plain", "json"');
  });

  test('неизвестный формат — ошибка commander и код 1', () => {
    const { stderr, status } = run('-f', 'xml', file1, file2);
    expect(status).toBe(1);
    expect(stderr).toMatch(/argument 'xml' is invalid/);
  });

  test('нет файла — короткое сообщение без стектрейса и код 1', () => {
    const { stdout, stderr, status } = run('nope.json', file2);
    expect(status).toBe(1);
    expect(stdout).toBe('');
    expect(stderr).toBe('gendiff: Cannot read nope.json: file not found');
  });

  test('не хватает аргумента — подсказка и код 1', () => {
    const { stderr, status } = run(file1);
    expect(status).toBe(1);
    expect(stderr).toMatch(/missing required argument 'filepath2'/);
  });
});
