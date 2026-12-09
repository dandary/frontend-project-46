install: # установить зависимости
	npm ci

link: # сделать команду gendiff доступной глобально
	npm link

setup: install link # установка «с нуля»

lint: # проверка линтером
	npx eslint .

fix: # автоисправление стиля
	npx eslint --fix .

test: # тесты
	npm test

test-coverage: # тесты с отчётом о покрытии
	npm run test:coverage

publish: # пробная публикация пакета
	npm publish --dry-run

.PHONY: install link setup lint fix test test-coverage publish
