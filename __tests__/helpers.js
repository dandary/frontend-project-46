import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export const getFixturePath = (filename) => path.join(dirname, '..', '__fixtures__', filename);

export const readFixture = (filename) => readFileSync(getFixturePath(filename), 'utf-8').trim();
