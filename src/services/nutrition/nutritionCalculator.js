import { convertToGrams } from './unitConverter.js'

const ZERO_NUTRIENTS = {
  energy: null,
  protein: null,
  carbohydrates: null,
  fat: null,
  fibre: null,
  sodium: null,
  calcium: null,
  iron: null,
  potassium: null,
}

export function calculateIngredientNutrition(ingredient) {
  if (!ingredient?.nutrition) return {...ZERO_NUTRIENTS}
  const density = ingredient.density ?? 1
  const grams = convertToGrams(ingredient.qty, ingredient.unit, density)
  const factor = grams / 100

  const aliases = {carbohydrates:'carbs'}
  return Object.keys(ZERO_NUTRIENTS).reduce((result, key) => {
    const value = ingredient.nutrition[key] ?? (aliases[key] ? ingredient.nutrition[aliases[key]] : undefined)
    result[key] = typeof value === 'number' ? value * factor : null
    return result
  }, {})
}

export function calculateRecipeNutrition(ingredients = []) {
  const totals = {...ZERO_NUTRIENTS}
  for (const ingredient of ingredients) {
    const contribution = calculateIngredientNutrition(ingredient)
    for (const [key, value] of Object.entries(contribution)) {
      if (typeof value === 'number') totals[key] = (totals[key] ?? 0) + value
    }
  }
  return totals
}

export function calculateNutritionPerServing(ingredients, servingCount = 1) {
  const total = calculateRecipeNutrition(ingredients)
  const servings = Math.max(Number(servingCount) || 1, 1)
  return Object.fromEntries(Object.entries(total).map(([key, value]) => [key, typeof value === 'number' ? value / servings : null]))
}

export function compareNutrition(originalIngredients, transformedIngredients) {
  const original = calculateRecipeNutrition(originalIngredients)
  const transformed = calculateRecipeNutrition(transformedIngredients)
  return Object.fromEntries(Object.keys(ZERO_NUTRIENTS).map((key) => {
    const before = original[key]
    const after = transformed[key]
    const difference = typeof before === 'number' && typeof after === 'number' ? after - before : null
    return [key, {before, after, difference, percentage: calculatePercentageDifference(before, after)}]
  }))
}

export function calculateNutrientDifference(before, after) {
  if (typeof before !== 'number' || typeof after !== 'number') return null
  return after - before
}

export function calculatePercentageDifference(before, after) {
  if (typeof before !== 'number' || typeof after !== 'number' || before === 0) return null
  return ((after - before) / before) * 100
}
