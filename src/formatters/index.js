import stylish from './stylish.js';
import plain from './plain.js';
import json from './json.js';
import GendiffError from '../errors.js';

const formatters = { stylish, plain, json };

export const formatNames = Object.keys(formatters);

export default (diffTree, formatName) => {
  const formatter = formatters[formatName];
  if (!formatter) {
    throw new GendiffError(
      `Unknown output format "${formatName}". Available: ${formatNames.join(', ')}`,
    );
  }
  return formatter(diffTree);
};
