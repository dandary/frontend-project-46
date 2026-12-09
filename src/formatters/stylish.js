const INDENT_SIZE = 4;
const SIGN_WIDTH = 2;

const markerIndent = (depth) => ' '.repeat(depth * INDENT_SIZE - SIGN_WIDTH);
const bracketIndent = (depth) => ' '.repeat((depth - 1) * INDENT_SIZE);

const formatValue = (value, depth) => {
  if (Array.isArray(value)) {
    return `[${value.map((item) => formatValue(item, depth)).join(', ')}]`;
  }
  if (value === null || typeof value !== 'object') {
    return String(value);
  }
  const lines = Object.entries(value)
    .map(([key, val]) => `${markerIndent(depth)}  ${key}: ${formatValue(val, depth + 1)}`);
  return ['{', ...lines, `${bracketIndent(depth)}}`].join('\n');
};

const line = (depth, sign, key, value) => `${markerIndent(depth)}${sign} ${key}: ${formatValue(value, depth + 1)}`;

const iter = (nodes, depth) => {
  const lines = nodes.flatMap((node) => {
    switch (node.status) {
      case 'nested':
        return `${markerIndent(depth)}  ${node.key}: ${iter(node.children, depth + 1)}`;
      case 'added':
        return line(depth, '+', node.key, node.value);
      case 'deleted':
        return line(depth, '-', node.key, node.value);
      case 'changed':
        return [line(depth, '-', node.key, node.value1), line(depth, '+', node.key, node.value2)];
      case 'unchanged':
        return line(depth, ' ', node.key, node.value);
      default:
        throw new Error(`Unknown node status: ${node.status}`);
    }
  });
  return ['{', ...lines, `${bracketIndent(depth)}}`].join('\n');
};

/** Дерево в виде «объекта» с отметками + и − у изменённых ключей. */
export default (diffTree) => iter(diffTree, 1);
