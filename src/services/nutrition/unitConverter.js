export const GRAM_UNITS = ['g', 'kg', 'mg']
export const VOLUME_UNITS = ['ml', 'l', 'tsp', 'tbsp', 'cup']

export const convertToGrams = (quantity, unit, ingredientDensity = 1) => {
  const amount = Number(quantity) || 0
  const conversions = {
    g: 1,
    kg: 1000,
    mg: 0.001,
  }
  if (conversions[unit]) return amount * conversions[unit]

  const volumeInMl = convertToMillilitres(amount, unit)
  return volumeInMl * ingredientDensity
}

export const convertToMillilitres = (quantity, unit) => {
  const amount = Number(quantity) || 0
  const conversions = {
    ml: 1,
    l: 1000,
    tsp: 5,
    tbsp: 15,
    cup: 240,
  }
  return amount * (conversions[unit] ?? 1)
}

export const convertIngredientUnit = (quantity, fromUnit, toUnit, ingredientDensity = 1) => {
  if (fromUnit === toUnit) return Number(quantity) || 0
  if (GRAM_UNITS.includes(fromUnit) && GRAM_UNITS.includes(toUnit)) {
    const grams = convertToGrams(quantity, fromUnit, ingredientDensity)
    if (toUnit === 'kg') return grams / 1000
    if (toUnit === 'mg') return grams * 1000
    return grams
  }
  if (VOLUME_UNITS.includes(fromUnit) && VOLUME_UNITS.includes(toUnit)) {
    const millilitres = convertToMillilitres(quantity, fromUnit)
    if (toUnit === 'l') return millilitres / 1000
    if (toUnit === 'cup') return millilitres / 240
    if (toUnit === 'tbsp') return millilitres / 15
    if (toUnit === 'tsp') return millilitres / 5
    return millilitres
  }
  return convertToGrams(quantity, fromUnit, ingredientDensity)
}
