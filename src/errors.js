/**
 * Ошибка, которую можно показать пользователю как есть (без стектрейса).
 */
export default class GendiffError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = 'GendiffError';
  }
}
