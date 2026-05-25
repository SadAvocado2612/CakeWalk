const COST_UNIT_BY_PURCHASE_UNIT = {
  kg: 'g',
  litre: 'ml',
};

const UNIT_TO_BASE_MULTIPLIER = {
  kg: 1000,
  g: 1,
  litre: 1000,
  ml: 1,
  tsp: 1,
  tbsp: 1,
  piece: 1,
};

export function getIngredientCostUnit(ingredientOrUnit) {
  const unit = typeof ingredientOrUnit === 'string' ? ingredientOrUnit : ingredientOrUnit?.unit;
  return ingredientOrUnit?.costUnit || COST_UNIT_BY_PURCHASE_UNIT[unit] || unit || '';
}

export function normalizeQuantityToCostUnit(quantity, unit) {
  return (Number(quantity) || 0) * (UNIT_TO_BASE_MULTIPLIER[unit] || 1);
}

export function convertQuantityBetweenUnits(quantity, fromUnit, toUnit) {
  const parsedQuantity = Number(quantity) || 0;
  if (!fromUnit || !toUnit || fromUnit === toUnit) return parsedQuantity;

  if (fromUnit === 'kg' && toUnit === 'g') return parsedQuantity * 1000;
  if (fromUnit === 'g' && toUnit === 'kg') return parsedQuantity / 1000;
  if (fromUnit === 'litre' && toUnit === 'ml') return parsedQuantity * 1000;
  if (fromUnit === 'ml' && toUnit === 'litre') return parsedQuantity / 1000;

  return parsedQuantity;
}

export function calculateCostPerUnit(quantity, totalCost, unit) {
  const parsedQuantity = Number(quantity);
  const parsedCost = Number(totalCost);
  if (!parsedQuantity || parsedQuantity <= 0 || parsedCost < 0) return 0;
  return parsedCost / normalizeQuantityToCostUnit(parsedQuantity, unit);
}

export function getIngredientCostPerUnit(ingredient) {
  if (!ingredient) return 0;
  if (ingredient.costUnit) return Number(ingredient.costPerUnit) || 0;
  return calculateCostPerUnit(ingredient.quantity, ingredient.totalCost, ingredient.unit);
}

export function calculateRecipe(recipe, ingredients, containers) {
  const ingredientBreakdown = (recipe.ingredients || []).map((row) => {
    const ingredient = ingredients.find((item) => item.id === row.ingredientId);
    const quantity = Number(row.quantity) || 0;
    const costUnit = getIngredientCostUnit(ingredient);
    const rowUnit = row.unit || costUnit || ingredient?.unit || '';
    const costQuantity = convertQuantityBetweenUnits(quantity, rowUnit, costUnit);
    const costPerUnit = getIngredientCostPerUnit(ingredient);
    const cost = costQuantity * costPerUnit;

    return {
      id: row.ingredientId,
      name: ingredient?.name || 'Missing ingredient',
      quantity,
      unit: rowUnit,
      costQuantity,
      costUnit,
      costPerUnit,
      cost,
      missing: !ingredient,
    };
  });

  const container = containers.find((item) => item.id === recipe.containerId);
  const ingredientsTotal = ingredientBreakdown.reduce((sum, item) => sum + item.cost, 0);
  const containerCount = Math.max(Number(recipe.containerCount) || 1, 1);
  const containerUnitCost = Number(container?.cost) || 0;
  const containerCost = containerUnitCost * containerCount;
  const totalCost = ingredientsTotal + containerCost;
  const profitMargin = Number(recipe.profitMargin) || 0;
  const suggestedPrice = totalCost + totalCost * (profitMargin / 100);

  return {
    ingredientBreakdown,
    ingredientsTotal,
    containerName: container?.name || 'No container selected',
    containerCount,
    containerUnitCost,
    containerCost,
    totalCost,
    profitMargin,
    suggestedPrice,
  };
}

export function scaleRecipeIngredients(recipe, targetWeight) {
  const baseWeight = Number(recipe.finalWeight) || 0;
  const nextWeight = Number(targetWeight) || 0;
  const factor = baseWeight > 0 && nextWeight > 0 ? nextWeight / baseWeight : 0;

  return {
    factor,
    rows: (recipe.ingredients || []).map((row) => ({
      ...row,
      quantity: (Number(row.quantity) || 0) * factor,
    })),
  };
}
