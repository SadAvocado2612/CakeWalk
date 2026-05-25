import { calculateCostPerUnit } from '../utils/calculations';

export const initialData = {
  ingredients: [
    {
      id: 'ingredient-sugar',
      name: 'Sugar',
      quantity: 5,
      unit: 'kg',
      totalCost: 250,
      costUnit: 'g',
      costPerUnit: calculateCostPerUnit(5, 250, 'kg'),
      createdAt: new Date().toISOString(),
    },
    {
      id: 'ingredient-milk',
      name: 'Milk',
      quantity: 2,
      unit: 'litre',
      totalCost: 120,
      costUnit: 'ml',
      costPerUnit: calculateCostPerUnit(2, 120, 'litre'),
      createdAt: new Date().toISOString(),
    },
    {
      id: 'ingredient-vanilla',
      name: 'Vanilla Essence',
      quantity: 100,
      unit: 'ml',
      totalCost: 180,
      costUnit: 'ml',
      costPerUnit: calculateCostPerUnit(100, 180, 'ml'),
      createdAt: new Date().toISOString(),
    },
  ],
  containers: [
    {
      id: 'container-cake-box',
      name: 'Small Cake Box',
      cost: 25,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'container-cupcake-box',
      name: 'Cupcake Box',
      cost: 15,
      createdAt: new Date().toISOString(),
    },
  ],
  recipes: [],
};
