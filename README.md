# CAKEWALK Cost Calculator

A cozy React + Vite desktop/web app for tracking bakery ingredients, packaging, and recipe costs in Indian Rupees.

## Features

- Ingredients CRUD with search, validation, and automatic cost-per-unit calculation
- Containers CRUD for boxes, jars, trays, and other packaging
- Recipes with dynamic ingredient rows, final product weight, container count, profit margin, duplication, scaling, and cost breakdowns
- Dashboard summary cards
- Printable/PDF recipe export
- Toast notifications, empty states, edit modals, and delete confirmations
- Local persistence with `localStorage`, so data remains after closing the app
- Warm light/dark bakery theme

## Local Storage Schema

The app stores one object under `offbeat-bakery-data-v1`:

```json
{
  "ingredients": [
    {
      "id": "string",
      "name": "Sugar",
      "quantity": 5,
      "unit": "kg",
      "totalCost": 250,
      "costUnit": "g",
      "costPerUnit": 0.05,
      "createdAt": "ISO date"
    }
  ],
  "containers": [
    {
      "id": "string",
      "name": "Small Cake Box",
      "cost": 25,
      "createdAt": "ISO date"
    }
  ],
  "recipes": [
    {
      "id": "string",
      "name": "Vanilla Cake",
      "description": "Optional notes",
      "finalWeight": 750,
      "finalWeightUnit": "g",
      "ingredients": [
        {
          "ingredientId": "string",
          "quantity": 0.5,
          "unit": "kg"
        }
      ],
      "containerId": "string",
      "containerCount": 1,
      "profitMargin": 30,
      "createdAt": "ISO date"
    }
  ]
}
```

## Setup

```bash
npm install
npm run dev
```

Then open the local URL Vite prints, usually:

```text
http://localhost:5173
```

## Production Build

```bash
npm run build
npm run preview
```

## Notes

Ingredient purchase units are normalized for recipe use. If sugar is purchased in `kg`, its cost is stored per `g`; if milk is purchased in `litre`, its cost is stored per `ml`. Recipe rows default to those smaller units, so a recipe can use `120 g` sugar instead of `0.12 kg`.

Saved recipes can be scaled by final product weight. For example, a 750 g recipe with 180 g sugar will show 60 g sugar when scaled to 250 g.
