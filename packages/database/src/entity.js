
function toCamelCase(value) {
  return value.replace(/_([a-z])/g, (_match, letter) => letter.toUpperCase());
}

class Entities {
  constructor(data) {
    for (const [key, value] of Object.entries(data)) {
      this[toCamelCase(key)] = value;
    }
  }
}

module.exports = { toCamelCase, Entities };