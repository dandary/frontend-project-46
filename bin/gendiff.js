#!/usr/bin/env node

import { readFileSync } from 'node:fs';
import { Command, Option } from 'commander';
import genDiff, { GendiffError } from '../src/index.js';
import { formatNames } from '../src/formatters/index.js';

const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf-8'));

const program = new Command();

program
  .name('gendiff')
  .version(version, '-V, --version', 'output the version number')
  .description('Compares two configuration files (JSON or YAML) and shows a difference.')
  .argument('<filepath1>')
  .argument('<filepath2>')
  .addOption(new Option('-f, --format <type>', 'output format').choices(formatNames).default('stylish'))
  .action((filepath1, filepath2, options) => {
    try {
      console.log(genDiff(filepath1, filepath2, options.format));
    } catch (error) {
      if (!(error instanceof GendiffError)) throw error;
      console.error(`gendiff: ${error.message}`);
      process.exitCode = 1;
    }
  });

program.parse();
