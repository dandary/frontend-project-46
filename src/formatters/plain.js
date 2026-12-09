const formatValue = (value) => {
  if (value !== null && typeof value === 'object') {
    return '[complex value]';
  }
  if (typeof value === 'string') {
    return `'${value}'`;
  }
  return String(value);
};

const lineBuilders = {
  added: (node, property) => `Property '${property}' was added with value: ${formatValue(node.value)}`,
  deleted: (node, property) => `Property '${property}' was removed`,
  changed: (node, property) => `Property '${property}' was updated. From ${formatValue(node.value1)} to ${formatValue(node.value2)}`,
};

const iter = (nodes, parentPath) => nodes.flatMap((node) => {
  const property = [...parentPath, node.key].join('.');
  if (node.status === 'nested') {
    return iter(node.children, [...parentPath, node.key]);
  }
  const buildLine = lineBuilders[node.status];
  return buildLine ? [buildLine(node, property)] : [];
});

/** Список изменений по одному на строку: «Property 'a.b' was updated...». */
export default (diffTree) => iter(diffTree, []).join('\n');
