export const SPECIAL_REQUEST_WORD_LIMIT = 100
export const TRANSACTION_REFERENCE_MAX_LENGTH = 150

export function countWords(value = '') {
  return (value.match(/\S+/g) ?? []).length
}

export function limitSpecialRequest(value) {
  const words = [...value.matchAll(/\S+/g)]
  return words.length > SPECIAL_REQUEST_WORD_LIMIT
    ? value.slice(0, words[SPECIAL_REQUEST_WORD_LIMIT].index).trimEnd()
    : value
}
