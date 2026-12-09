import { readFileSync } from 'node:fs';
import path from 'node:path';
import parse from './parsers.js';
import buildDiff from './buildDiff.js';
import format from './formatters/index.js';
import GendiffError from './errors.js';

const getFormat = (filepath) => path.extname(filepath).slice(1).toLowerCase();

const readData = (filepath) => {
  const fullPath = path.resolve(process.cwd(), filepath);
  let content;
  try {
    content = readFileSync(fullPath, 'utf-8');
  } catch (error) {
    const reason = error.code === 'ENOENT' ? 'file not found' : error.message;
    throw new GendiffError(`Cannot read ${filepath}: ${reason}`, { cause: error });
  }
  return parse(content, getFormat(filepath), filepath);
};

/**
 * Сравнивает два файла (JSON или YAML) и возвращает различия в виде строки.
 * @param {string} filepath1 путь к первому файлу
 * @param {string} filepath2 путь ко второму файлу
 * @param {'stylish'|'plain'|'json'} [formatName='stylish'] формат вывода
 * @returns {string}
 */
const genDiff = (filepath1, filepath2, formatName = 'stylish') => {
  const data1 = readData(filepath1);
  const data2 = readData(filepath2);
  return format(buildDiff(data1, data2), formatName);
};

export { buildDiff, GendiffError };
export default genDiff;
