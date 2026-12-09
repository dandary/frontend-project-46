# gendiff — вычислитель отличий

[![CI](https://github.com/dandary/frontend-project-46/actions/workflows/ci.yml/badge.svg)](https://github.com/dandary/frontend-project-46/actions/workflows/ci.yml)
[![hexlet-check](https://github.com/dandary/frontend-project-46/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/dandary/frontend-project-46/actions/workflows/hexlet-check.yml)
![coverage](https://img.shields.io/badge/coverage-100%25-brightgreen)
![node](https://img.shields.io/badge/node-%3E%3D20-339933)

CLI-утилита и библиотека на Node.js, которая сравнивает два конфигурационных файла (JSON или YAML) и показывает, что изменилось. Такая задача встречается при проверке конфигов перед деплоем, в тестах API (сравнить ожидаемый и фактический ответ) и в ревью изменений настроек.

```text
$ gendiff file1.json file2.yaml
{
    common: {
      + follow: false
        setting1: Value 1
      - setting2: 200
      - setting3: true
      + setting3: null
      + setting4: blah blah
      ...
```

## Возможности

- входные форматы: **JSON**, **YAML** (`.yml`, `.yaml`, регистр расширения не важен), можно сравнивать JSON с YAML;
- вложенные структуры любой глубины, массивы сравниваются как значения;
- три формата вывода: **stylish** (дерево), **plain** (список изменений), **json** (для машинной обработки);
- понятные сообщения об ошибках и код выхода `1`: файл не найден, битый JSON/YAML, неподдерживаемый формат;
- работает и как CLI, и как библиотека.

## Установка

Нужен Node.js 20+.

```bash
git clone https://github.com/dandary/frontend-project-46.git
cd frontend-project-46
make setup        # npm ci + npm link — команда gendiff станет доступна в терминале
```

## Использование

```text
Usage: gendiff [options] <filepath1> <filepath2>

Options:
  -V, --version        output the version number
  -f, --format <type>  output format (choices: "stylish", "plain", "json", default: "stylish")
  -h, --help           display help for command
```

**plain** — только изменения, по одному на строку:

```text
$ gendiff -f plain file1.json file2.yaml
Property 'common.follow' was added with value: false
Property 'common.setting2' was removed
Property 'common.setting3' was updated. From true to null
Property 'common.setting5' was added with value: [complex value]
...
```

**json** — дерево различий целиком:

```bash
gendiff -f json file1.json file2.yaml
```

**Ошибки:**

```text
$ gendiff missing.json file2.json
gendiff: Cannot read missing.json: file not found
```

### Как библиотека

```js
import genDiff from '@hexlet/code';

const diff = genDiff('before.yml', 'after.json', 'plain');
```

Записи работы утилиты (asciinema): [плоские JSON](https://asciinema.org/a/aO7WXJ44NJal35GaMaT70iWE1) · [YAML](https://asciinema.org/a/pIaGc0TZHcFJpmR8KYC0bummQ) · [stylish](https://asciinema.org/a/NhO0wSWwcuZDc5H8qMj0WTZC5) · [plain](https://asciinema.org/a/uJHuRagkm5qRXsyCjrSHIrnJL) · [json](https://asciinema.org/a/COLsz1hvAFoIE6WWxRoKyp6kn)

## Как устроено

```text
файл → parsers.js → объект ─┐
                            ├→ buildDiff.js → дерево различий → formatters/ → строка
файл → parsers.js → объект ─┘
```

| Модуль | Ответственность |
|---|---|
| [`src/parsers.js`](src/parsers.js) | JSON/YAML → объект; проверка, что на верхнем уровне объект |
| [`src/buildDiff.js`](src/buildDiff.js) | чистая функция: два объекта → дерево узлов `added / deleted / changed / unchanged / nested` |
| [`src/formatters/`](src/formatters) | stylish, plain, json; новый формат добавляется одним файлом и строкой в `index.js` |
| [`src/index.js`](src/index.js) | чтение файлов и сборка шагов вместе |
| [`bin/gendiff.js`](bin/gendiff.js) | CLI на commander: разбор аргументов, вывод ошибок без стектрейса |

Почему так: построение дерева не знает о формате вывода, а форматтеры ничего не знают о файлах. Поэтому каждую часть можно тестировать отдельно.

## Тестирование

71 тест на Jest, покрытие **100%**, порог в CI не ниже 95%.

| Файл | Что проверяет |
|---|---|
| [`buildDiff.test.js`](__tests__/buildDiff.test.js) | все типы узлов, сортировка ключей, массивы, `null`, строгое сравнение (`0` ≠ `false`, `1` ≠ `'1'`), неизменность входных данных |
| [`parsers.test.js`](__tests__/parsers.test.js) | JSON/YAML, пустой файл, битый файл (с причиной в `error.cause`), массив или число на верхнем уровне |
| [`formatters.test.js`](__tests__/formatters.test.js) | точный вывод stylish/plain, json восстанавливается без потерь, неизвестный формат |
| [`gendiff.test.js`](__tests__/gendiff.test.js) | сквозные сценарии: все пары JSON↔YAML × все форматы, относительные пути, ошибки |
| [`cli.test.js`](__tests__/cli.test.js) | запуск настоящего CLI: вывод, флаги, `--version`, `--help`, коды выхода и тексты ошибок |

```bash
make test            # тесты
make test-coverage   # тесты + отчёт о покрытии в coverage/
make lint            # ESLint (airbnb-base)
```

CI (GitHub Actions) прогоняет линтер, тесты и смоук-тест CLI на **Ubuntu и Windows** с Node 20 и 22. Переносы строк зафиксированы в `.gitattributes`, поэтому проект одинаково собирается на любой ОС.

## Стек

Node.js · commander · js-yaml · lodash · Jest · ESLint · GitHub Actions

## История

Проект начат в 2023 году как учебный на [Хекслете](https://ru.hexlet.io). В 2026 году переработан: модульная архитектура, обработка ошибок, исправлено сравнение массивов, тесты вместо одного сценария выросли до 71 с полным покрытием, CI на двух ОС.

---

Алевтина Тимеева · Telegram [@Dandary](https://t.me/Dandary) · [QA-портфолио](https://github.com/dandary/qa-portfolio)
