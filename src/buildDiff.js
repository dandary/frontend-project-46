import _ from 'lodash';

/**
 * Строит дерево различий двух объектов.
 *
 * Узел дерева: { key, status, ... }
 *  - nested    — оба значения объекты, различия в children
 *  - added     — ключ есть только во втором объекте (value)
 *  - deleted   — ключ есть только в первом объекте (value)
 *  - changed   — значение изменилось (value1 → value2)
 *  - unchanged — значение не изменилось (value)
 *
 * Массивы сравниваются целиком, как значения: порядок элементов важен.
 */
const buildDiff = (data1, data2) => {
  const keys = _.sortBy(_.union(Object.keys(data1), Object.keys(data2)));

  return keys.map((key) => {
    const value1 = data1[key];
    const value2 = data2[key];

    if (!Object.hasOwn(data1, key)) {
      return { status: 'added', key, value: value2 };
    }
    if (!Object.hasOwn(data2, key)) {
      return { status: 'deleted', key, value: value1 };
    }
    if (_.isPlainObject(value1) && _.isPlainObject(value2)) {
      return { status: 'nested', key, children: buildDiff(value1, value2) };
    }
    if (_.isEqual(value1, value2)) {
      return { status: 'unchanged', key, value: value1 };
    }
    return {
      status: 'changed', key, value1, value2,
    };
  });
};

export default buildDiff;
