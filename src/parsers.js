import yaml from 'js-yaml';
import GendiffError from './errors.js';

const parsers = {
  json: JSON.parse,
  yaml: yaml.load,
  yml: yaml.load,
};

export const supportedFormats = Object.keys(parsers);

/**
 * Превращает текст файла в объект.
 * @param {string} content содержимое файла
 * @param {string} format формат: json, yaml или yml
 * @param {string} [source] имя файла — для понятного текста ошибки
 * @returns {object}
 */
export default (content, format, source = 'input') => {
  const parse = parsers[format];
  if (!parse) {
    throw new GendiffError(
      `Unsupported file format ".${format}" (${source}). Supported: ${supportedFormats.join(', ')}`,
    );
  }

  let data;
  try {
    data = parse(content);
  } catch (error) {
    throw new GendiffError(`Cannot parse ${source}: ${error.message}`, { cause: error });
  }

  // Пустой YAML-файл js-yaml читает как undefined — считаем его пустым объектом.
  if (data === undefined || data === null) {
    return {};
  }
  if (typeof data !== 'object' || Array.isArray(data)) {
    throw new GendiffError(`${source} must contain an object at the top level`);
  }
  return data;
};
