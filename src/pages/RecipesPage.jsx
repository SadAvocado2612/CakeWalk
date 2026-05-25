import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { jsPDF } from 'jspdf';
import {
  Calculator,
  CakeSlice,
  Copy,
  Edit3,
  FileDown,
  Plus,
  ReceiptText,
  Ruler,
  Trash2,
  X,
} from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import FieldError from '../components/FieldError';
import Modal from '../components/Modal';
import {
  calculateRecipe,
  convertQuantityBetweenUnits,
  getIngredientCostPerUnit,
  getIngredientCostUnit,
  scaleRecipeIngredients,
} from '../utils/calculations';
import { formatCurrency, formatNumber } from '../utils/formatters';
import { createId } from '../utils/id';

const emptyRecipe = {
  name: '',
  description: '',
  finalWeight: '',
  finalWeightUnit: 'g',
  ingredients: [{ ingredientId: '', quantity: '', unit: '' }],
  containerId: '',
  containerCount: 1,
  profitMargin: 30,
};

function createRecipeForm(recipe) {
  const source = recipe || emptyRecipe;
  const rows = source.ingredients?.length ? source.ingredients : emptyRecipe.ingredients;

  return {
    ...emptyRecipe,
    ...source,
    ingredients: rows.map((row) => ({ ...row })),
    finalWeight: source.finalWeight ?? '',
    finalWeightUnit: source.finalWeightUnit || 'g',
    containerCount: source.containerCount ?? 1,
    profitMargin: source.profitMargin ?? 30,
  };
}

function validateRecipe(form, ingredients, containers) {
  const errors = {};
  const rowErrors = [];

  if (!form.name.trim()) errors.name = 'Please add the recipe name.';
  if (!form.ingredients.length) errors.ingredients = 'Add at least one ingredient.';

  form.ingredients.forEach((row, index) => {
    const rowError = {};
    if (!row.ingredientId) rowError.ingredientId = 'Choose an ingredient.';
    if (!row.quantity) rowError.quantity = 'Enter quantity used.';
    if (Number(row.quantity) <= 0) rowError.quantity = 'Quantity must be more than zero.';
    rowErrors[index] = rowError;
  });

  if (rowErrors.some((row) => Object.keys(row).length)) errors.rows = rowErrors;
  if (containers.length && !form.containerId) errors.containerId = 'Please select a container.';
  if (form.finalWeight && Number(form.finalWeight) <= 0) errors.finalWeight = 'Final weight must be more than zero.';
  if (!form.containerCount) errors.containerCount = 'Please enter how many containers are used.';
  if (Number(form.containerCount) <= 0) errors.containerCount = 'Container count must be more than zero.';
  if (Number(form.profitMargin) < 0) errors.profitMargin = 'Profit margin cannot be negative.';
  if (!ingredients.length) errors.ingredients = 'Add ingredients before saving a recipe.';
  if (!containers.length) errors.containerId = 'Add a container before saving a recipe.';

  return errors;
}

function RecipeModal({ isOpen, recipe, ingredients, containers, onClose, onSubmit }) {
  const [form, setForm] = useState(createRecipeForm(recipe));
  const [errors, setErrors] = useState({});
  const preview = useMemo(() => calculateRecipe(form, ingredients, containers), [form, ingredients, containers]);

  useEffect(() => {
    if (isOpen) {
      setForm(createRecipeForm(recipe));
      setErrors({});
    }
  }, [isOpen, recipe]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const updateIngredientRow = (index, field, value) => {
    setForm((current) => {
      const nextRows = current.ingredients.map((row, rowIndex) => {
        if (rowIndex !== index) return row;
        if (field === 'ingredientId') {
          const selectedIngredient = ingredients.find((ingredient) => ingredient.id === value);
          return { ...row, ingredientId: value, unit: getIngredientCostUnit(selectedIngredient) };
        }
        return { ...row, [field]: value };
      });
      return { ...current, ingredients: nextRows };
    });
    setErrors((current) => {
      const nextRows = [...(current.rows || [])];
      nextRows[index] = { ...(nextRows[index] || {}), [field]: undefined };
      return { ...current, rows: nextRows, ingredients: undefined };
    });
  };

  const addIngredientRow = () => {
    setForm((current) => ({
      ...current,
      ingredients: [...current.ingredients, { ingredientId: '', quantity: '', unit: '' }],
    }));
  };

  const removeIngredientRow = (index) => {
    setForm((current) => ({
      ...current,
      ingredients: current.ingredients.filter((_, rowIndex) => rowIndex !== index),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateRecipe(form, ingredients, containers);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    onSubmit({
      ...form,
      name: form.name.trim(),
      description: form.description.trim(),
      finalWeight: form.finalWeight ? Number(form.finalWeight) : '',
      finalWeightUnit: form.finalWeightUnit || 'g',
      containerCount: Number(form.containerCount) || 1,
      profitMargin: Number(form.profitMargin) || 0,
      ingredients: form.ingredients.map((row) => ({
        ...row,
        quantity: Number(row.quantity),
      })),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      title={recipe ? 'Edit Recipe' : 'Add Recipe'}
      subtitle="Build the recipe, pick packaging, and preview the final cost."
      onClose={onClose}
      size="max-w-5xl"
    >
      <form className="space-y-6" onSubmit={handleSubmit}>
        <section className="soft-card p-4">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-bakery-cocoa text-sm font-extrabold text-white">
              1
            </span>
            <h3 className="text-lg font-extrabold text-bakery-espresso dark:text-bakery-cream">
              Recipe Details
            </h3>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="recipe-name">
                Recipe Name
              </label>
              <input
                id="recipe-name"
                className="field-input"
                placeholder="Vanilla Celebration Cake"
                value={form.name}
                onChange={(event) => updateField('name', event.target.value)}
              />
              <FieldError message={errors.name} />
            </div>
            <div>
              <label className="field-label" htmlFor="profit-margin">
                Profit Margin %
              </label>
              <input
                id="profit-margin"
                className="field-input"
                min="0"
                step="0.1"
                type="number"
                value={form.profitMargin}
                onChange={(event) => updateField('profitMargin', event.target.value)}
              />
              <FieldError message={errors.profitMargin} />
            </div>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-[1fr_10rem]">
            <div>
              <label className="field-label" htmlFor="final-weight">
                Final Product Weight
              </label>
              <input
                id="final-weight"
                className="field-input"
                min="0"
                step="0.001"
                type="number"
                placeholder="750"
                value={form.finalWeight}
                onChange={(event) => updateField('finalWeight', event.target.value)}
              />
              <FieldError message={errors.finalWeight} />
            </div>
            <div>
              <label className="field-label" htmlFor="final-weight-unit">
                Weight Unit
              </label>
              <select
                id="final-weight-unit"
                className="field-input"
                value={form.finalWeightUnit}
                onChange={(event) => updateField('finalWeightUnit', event.target.value)}
              >
                <option value="g">g</option>
                <option value="kg">kg</option>
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className="field-label" htmlFor="recipe-description">
              Description
            </label>
            <textarea
              id="recipe-description"
              className="field-input min-h-24 resize-y"
              placeholder="Optional notes"
              value={form.description}
              onChange={(event) => updateField('description', event.target.value)}
            />
          </div>
        </section>

        <section className="soft-card p-4">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-bakery-cocoa text-sm font-extrabold text-white">
                2
              </span>
              <h3 className="text-lg font-extrabold text-bakery-espresso dark:text-bakery-cream">
                Ingredients Used
              </h3>
            </div>
            <button className="secondary-button" type="button" onClick={addIngredientRow}>
              <Plus size={17} />
              Add Row
            </button>
          </div>
          <FieldError message={errors.ingredients} />
          <div className="hidden gap-3 px-3 text-xs font-bold uppercase tracking-[0.12em] text-bakery-cocoa md:grid md:grid-cols-[1.4fr_.8fr_.6fr_.7fr_auto]">
            <span>Ingredient</span>
            <span>Quantity Used</span>
            <span>Unit</span>
            <span>Cost</span>
            <span aria-hidden="true" />
          </div>
          <div className="space-y-3">
            {form.ingredients.map((row, index) => {
              const selectedIngredient = ingredients.find((ingredient) => ingredient.id === row.ingredientId);
              const costUnit = getIngredientCostUnit(selectedIngredient);
              const rowUnit = row.unit || costUnit;
              const rowCost =
                convertQuantityBetweenUnits(row.quantity, rowUnit, costUnit) *
                getIngredientCostPerUnit(selectedIngredient);

              return (
                <div key={`${index}-${row.ingredientId}`} className="grid gap-3 rounded-lg bg-white/70 p-3 dark:bg-white/5 md:grid-cols-[1.4fr_.8fr_.6fr_.7fr_auto] md:items-start">
                  <div>
                    <label className="sr-only" htmlFor={`recipe-ingredient-${index}`}>
                      Ingredient
                    </label>
                    <select
                      id={`recipe-ingredient-${index}`}
                      className="field-input"
                      value={row.ingredientId}
                      onChange={(event) => updateIngredientRow(index, 'ingredientId', event.target.value)}
                    >
                      <option value="">Select ingredient</option>
                      {ingredients.map((ingredient) => (
                        <option key={ingredient.id} value={ingredient.id}>
                          {ingredient.name}
                        </option>
                      ))}
                    </select>
                    <FieldError message={errors.rows?.[index]?.ingredientId} />
                  </div>
                  <div>
                    <label className="sr-only" htmlFor={`recipe-quantity-${index}`}>
                      Quantity Used
                    </label>
                    <input
                      id={`recipe-quantity-${index}`}
                      className="field-input"
                      min="0"
                      step="0.001"
                      type="number"
                      placeholder="0.5"
                      value={row.quantity}
                      onChange={(event) => updateIngredientRow(index, 'quantity', event.target.value)}
                    />
                    <FieldError message={errors.rows?.[index]?.quantity} />
                  </div>
                  <div>
                    <p className="sr-only">Unit</p>
                    <div className="flex h-[42px] items-center rounded-lg border border-bakery-biscuit bg-bakery-cream px-3 text-sm font-bold text-bakery-cocoa dark:bg-white/5">
                      {rowUnit || '-'}
                    </div>
                  </div>
                  <div>
                    <p className="sr-only">Cost</p>
                    <div className="flex h-[42px] items-center rounded-lg bg-bakery-milk px-3 text-sm font-extrabold text-bakery-espresso dark:bg-white/10 dark:text-bakery-cream">
                      {formatCurrency(rowCost)}
                    </div>
                  </div>
                  <button
                    className="icon-button"
                    type="button"
                    onClick={() => removeIngredientRow(index)}
                    aria-label="Remove ingredient row"
                    disabled={form.ingredients.length === 1}
                  >
                    <X size={17} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="soft-card p-4">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-bakery-cocoa text-sm font-extrabold text-white">
              3
            </span>
            <h3 className="text-lg font-extrabold text-bakery-espresso dark:text-bakery-cream">
              Container
            </h3>
          </div>
          <div className="grid gap-4 md:grid-cols-[1fr_12rem_auto] md:items-end">
            <div>
              <label className="field-label" htmlFor="recipe-container">
                Selected Container
              </label>
              <select
                id="recipe-container"
                className="field-input"
                value={form.containerId}
                onChange={(event) => updateField('containerId', event.target.value)}
              >
                <option value="">Select container</option>
                {containers.map((container) => (
                  <option key={container.id} value={container.id}>
                    {container.name} - {formatCurrency(container.cost)}
                  </option>
                ))}
              </select>
              <FieldError message={errors.containerId} />
            </div>
            <div>
              <label className="field-label" htmlFor="container-count">
                No. of Containers
              </label>
              <input
                id="container-count"
                className="field-input"
                min="1"
                step="1"
                type="number"
                value={form.containerCount}
                onChange={(event) => updateField('containerCount', event.target.value)}
              />
              <FieldError message={errors.containerCount} />
            </div>
            <div className="rounded-lg bg-white/70 p-4 text-right dark:bg-white/5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-bakery-cocoa">Preview Total</p>
              <p className="mt-1 text-2xl font-extrabold text-bakery-espresso dark:text-bakery-cream">
                {formatCurrency(preview.totalCost)}
              </p>
              <p className="text-xs font-semibold text-bakery-cocoa">
                Price: {formatCurrency(preview.suggestedPrice)}
              </p>
            </div>
          </div>
        </section>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button className="secondary-button" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary-button" type="submit">
            Save Recipe
          </button>
        </div>
      </form>
    </Modal>
  );
}

function BreakdownModal({ recipe, ingredients, containers, onClose }) {
  const breakdown = recipe ? calculateRecipe(recipe, ingredients, containers) : null;
  if (!recipe || !breakdown) return null;

  return (
    <Modal isOpen={Boolean(recipe)} title={`${recipe.name} Cost`} subtitle="Ingredient-wise recipe breakdown." onClose={onClose} size="max-w-3xl">
      <div className="space-y-4">
        <div className="overflow-hidden rounded-lg border border-bakery-biscuit">
          <table className="w-full text-left text-sm">
            <thead className="bg-bakery-milk text-xs uppercase tracking-[0.12em] text-bakery-cocoa dark:bg-white/10">
              <tr>
                <th className="px-4 py-3">Ingredient</th>
                <th className="px-4 py-3">Used</th>
                <th className="px-4 py-3">Rate</th>
                <th className="px-4 py-3 text-right">Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bakery-biscuit bg-white/70 dark:divide-white/10 dark:bg-white/5">
              {breakdown.ingredientBreakdown.map((item, index) => (
                <tr key={`${item.id}-${index}`}>
                  <td className="px-4 py-3 font-bold text-bakery-espresso dark:text-bakery-cream">
                    {item.name}
                  </td>
                  <td className="px-4 py-3 text-bakery-cocoa">
                    {formatNumber(item.quantity)} {item.unit}
                  </td>
                  <td className="px-4 py-3 text-bakery-cocoa">
                    {formatCurrency(item.costPerUnit)} / {item.costUnit}
                  </td>
                  <td className="px-4 py-3 text-right font-extrabold text-bakery-espresso dark:text-bakery-cream">
                    {formatCurrency(item.cost)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-white/70 p-4 dark:bg-white/5">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-bakery-cocoa">Ingredients</p>
            <p className="mt-1 text-xl font-extrabold text-bakery-espresso dark:text-bakery-cream">
              {formatCurrency(breakdown.ingredientsTotal)}
            </p>
          </div>
          <div className="rounded-lg bg-white/70 p-4 dark:bg-white/5">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-bakery-cocoa">
              {breakdown.containerName} x {breakdown.containerCount}
            </p>
            <p className="mt-1 text-xl font-extrabold text-bakery-espresso dark:text-bakery-cream">
              {formatCurrency(breakdown.containerCost)}
            </p>
          </div>
          <div className="rounded-lg bg-bakery-cocoa p-4 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-white/75">Final Cost</p>
            <p className="mt-1 text-2xl font-extrabold">{formatCurrency(breakdown.totalCost)}</p>
            <p className="text-xs font-semibold text-white/80">
              Sell at {formatCurrency(breakdown.suggestedPrice)} for {breakdown.profitMargin}% margin
            </p>
          </div>
        </div>
        {recipe.finalWeight ? (
          <div className="rounded-lg bg-bakery-milk p-4 text-sm font-semibold text-bakery-espresso dark:bg-white/10 dark:text-bakery-cream">
            Saved batch weight: {formatNumber(recipe.finalWeight)} {recipe.finalWeightUnit || 'g'}
          </div>
        ) : null}
      </div>
    </Modal>
  );
}

function ScaleRecipeModal({ recipe, ingredients, onClose }) {
  const [targetWeight, setTargetWeight] = useState('');
  const baseWeight = Number(recipe?.finalWeight) || 0;
  const scaled = recipe ? scaleRecipeIngredients(recipe, targetWeight) : { factor: 0, rows: [] };

  useEffect(() => {
    if (recipe) {
      setTargetWeight('');
    }
  }, [recipe]);

  if (!recipe) return null;

  const canScale = baseWeight > 0 && Number(targetWeight) > 0;

  return (
    <Modal
      isOpen={Boolean(recipe)}
      title={`Scale ${recipe.name}`}
      subtitle="Enter the new final weight to resize every ingredient."
      onClose={onClose}
      size="max-w-3xl"
    >
      <div className="space-y-4">
        <div className="grid gap-4 rounded-lg bg-white/70 p-4 dark:bg-white/5 sm:grid-cols-[1fr_1fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-bakery-cocoa">Saved Weight</p>
            <p className="mt-1 text-xl font-extrabold text-bakery-espresso dark:text-bakery-cream">
              {baseWeight ? `${formatNumber(baseWeight)} ${recipe.finalWeightUnit || 'g'}` : 'Not saved'}
            </p>
          </div>
          <div>
            <label className="field-label" htmlFor="scale-target-weight">
              New Final Weight ({recipe.finalWeightUnit || 'g'})
            </label>
            <input
              id="scale-target-weight"
              className="field-input"
              min="0"
              step="0.001"
              type="number"
              placeholder="250"
              value={targetWeight}
              onChange={(event) => setTargetWeight(event.target.value)}
            />
          </div>
        </div>

        {!baseWeight ? (
          <div className="rounded-lg bg-bakery-rose/20 p-4 text-sm font-semibold text-bakery-espresso dark:text-bakery-cream">
            Add a final product weight to this recipe first, then it can be scaled.
          </div>
        ) : null}

        {canScale ? (
          <div className="overflow-hidden rounded-lg border border-bakery-biscuit">
            <table className="w-full text-left text-sm">
              <thead className="bg-bakery-milk text-xs uppercase tracking-[0.12em] text-bakery-cocoa dark:bg-white/10">
                <tr>
                  <th className="px-4 py-3">Ingredient</th>
                  <th className="px-4 py-3">Saved Qty</th>
                  <th className="px-4 py-3">New Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bakery-biscuit bg-white/70 dark:divide-white/10 dark:bg-white/5">
                {scaled.rows.map((row, index) => {
                  const ingredient = ingredients.find((item) => item.id === row.ingredientId);
                  const originalRow = recipe.ingredients[index] || {};
                  const unit = row.unit || ingredient?.unit || '';

                  return (
                    <tr key={`${row.ingredientId}-${index}`}>
                      <td className="px-4 py-3 font-bold text-bakery-espresso dark:text-bakery-cream">
                        {ingredient?.name || 'Missing ingredient'}
                      </td>
                      <td className="px-4 py-3 text-bakery-cocoa">
                        {formatNumber(originalRow.quantity)} {unit}
                      </td>
                      <td className="px-4 py-3 font-extrabold text-bakery-espresso dark:text-bakery-cream">
                        {formatNumber(row.quantity)} {unit}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}

        {canScale ? (
          <div className="rounded-lg bg-bakery-milk p-4 text-sm font-semibold text-bakery-espresso dark:bg-white/10 dark:text-bakery-cream">
            Scale factor: {formatNumber(scaled.factor)}x
          </div>
        ) : null}
      </div>
    </Modal>
  );
}

function exportRecipePdf(recipe, ingredients, containers) {
  const breakdown = calculateRecipe(recipe, ingredients, containers);
  const doc = new jsPDF();
  let y = 18;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('CAKEWALK Cost Calculator', 14, y);
  y += 12;

  doc.setFontSize(15);
  doc.text(recipe.name, 14, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  if (recipe.description) {
    const lines = doc.splitTextToSize(recipe.description, 180);
    doc.text(lines, 14, y);
    y += lines.length * 5 + 4;
  }

  if (recipe.finalWeight) {
    doc.text(`Final product weight: ${formatNumber(recipe.finalWeight)} ${recipe.finalWeightUnit || 'g'}`, 14, y);
    y += 6;
  }

  doc.setFont('helvetica', 'bold');
  doc.text('Ingredient Breakdown', 14, y);
  y += 7;
  doc.setFont('helvetica', 'normal');
  breakdown.ingredientBreakdown.forEach((item) => {
    doc.text(
      `${item.name}: ${formatNumber(item.quantity)} ${item.unit} x ${formatCurrency(item.costPerUnit)} / ${item.costUnit} = ${formatCurrency(item.cost)}`,
      14,
      y,
    );
    y += 6;
  });

  y += 3;
  doc.text(
    `Container (${breakdown.containerName} x ${breakdown.containerCount}): ${formatCurrency(breakdown.containerCost)}`,
    14,
    y,
  );
  y += 8;
  doc.setFont('helvetica', 'bold');
  doc.text(`Final Cost: ${formatCurrency(breakdown.totalCost)}`, 14, y);
  y += 7;
  doc.text(`Suggested Selling Price: ${formatCurrency(breakdown.suggestedPrice)}`, 14, y);

  doc.save(`${recipe.name.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-cost.pdf`);
}

export default function RecipesPage({ recipes, ingredients, containers, onCreate, onUpdate, onDelete, onDuplicate }) {
  const [modalMode, setModalMode] = useState(null);
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [recipeToDelete, setRecipeToDelete] = useState(null);
  const [breakdownRecipe, setBreakdownRecipe] = useState(null);
  const [scaleRecipe, setScaleRecipe] = useState(null);

  const recipeCards = recipes.map((recipe) => ({
    recipe,
    breakdown: calculateRecipe(recipe, ingredients, containers),
  }));

  const openCreateModal = () => {
    setEditingRecipe(null);
    setModalMode('create');
  };

  const openEditModal = (recipe) => {
    setEditingRecipe(recipe);
    setModalMode('edit');
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingRecipe(null);
  };

  const handleSubmit = (payload) => {
    if (editingRecipe) {
      onUpdate({ ...editingRecipe, ...payload });
    } else {
      onCreate({ ...payload, id: createId('recipe'), createdAt: new Date().toISOString() });
    }
    closeModal();
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-bakery-cocoa">Bake Sheet</p>
          <h2 className="font-display text-3xl font-extrabold text-bakery-espresso dark:text-bakery-cream">
            Recipes
          </h2>
        </div>
        <button className="primary-button md:self-end" onClick={openCreateModal}>
          <Plus size={18} />
          Add Recipe
        </button>
      </div>

      {recipeCards.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {recipeCards.map(({ recipe, breakdown }) => (
            <motion.article
              key={recipe.id}
              className="soft-card p-4"
              layout
              whileHover={{ y: -3 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-bakery-rose/20 text-bakery-rose">
                    <CakeSlice size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-bakery-espresso dark:text-bakery-cream">
                      {recipe.name}
                    </h3>
                    {recipe.description ? (
                      <p className="mt-1 line-clamp-2 text-sm leading-6 text-bakery-cocoa dark:text-bakery-biscuit">
                        {recipe.description}
                      </p>
                    ) : null}
                  </div>
                </div>
                <div className="flex flex-wrap justify-end gap-2">
                  <button className="icon-button" onClick={() => openEditModal(recipe)} aria-label={`Edit ${recipe.name}`}>
                    <Edit3 size={16} />
                  </button>
                  <button className="icon-button" onClick={() => onDuplicate(recipe)} aria-label={`Duplicate ${recipe.name}`}>
                    <Copy size={16} />
                  </button>
                  <button className="icon-button" onClick={() => setRecipeToDelete(recipe)} aria-label={`Delete ${recipe.name}`}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {recipe.finalWeight ? (
                <div className="mt-4 rounded-lg bg-bakery-milk p-3 text-sm font-bold text-bakery-espresso dark:bg-white/10 dark:text-bakery-cream">
                  Final weight: {formatNumber(recipe.finalWeight)} {recipe.finalWeightUnit || 'g'}
                </div>
              ) : null}

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg bg-bakery-cream p-3 dark:bg-white/5">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-bakery-cocoa">Ingredients</p>
                  <p className="mt-1 font-extrabold text-bakery-espresso dark:text-bakery-cream">
                    {formatCurrency(breakdown.ingredientsTotal)}
                  </p>
                </div>
                <div className="rounded-lg bg-bakery-cream p-3 dark:bg-white/5">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-bakery-cocoa">
                    Container x {breakdown.containerCount}
                  </p>
                  <p className="mt-1 font-extrabold text-bakery-espresso dark:text-bakery-cream">
                    {formatCurrency(breakdown.containerCost)}
                  </p>
                </div>
                <div className="rounded-lg bg-bakery-cocoa p-3 text-white">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-white/75">Final</p>
                  <p className="mt-1 text-lg font-extrabold">{formatCurrency(breakdown.totalCost)}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <button className="primary-button" onClick={() => setBreakdownRecipe(recipe)}>
                  <Calculator size={18} />
                  Calculate Cost
                </button>
                <button className="secondary-button" onClick={() => setScaleRecipe(recipe)}>
                  <Ruler size={18} />
                  Scale Recipe
                </button>
                <button className="secondary-button" onClick={() => exportRecipePdf(recipe, ingredients, containers)}>
                  <FileDown size={18} />
                  Export PDF
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={ReceiptText}
          title="No recipes yet"
          message="Create a recipe to combine ingredients, packaging, and profit margin."
          action={
            <button className="primary-button" onClick={openCreateModal}>
              <Plus size={18} />
              Add Recipe
            </button>
          }
        />
      )}

      <RecipeModal
        isOpen={Boolean(modalMode)}
        recipe={editingRecipe}
        ingredients={ingredients}
        containers={containers}
        onClose={closeModal}
        onSubmit={handleSubmit}
      />

      <BreakdownModal
        recipe={breakdownRecipe}
        ingredients={ingredients}
        containers={containers}
        onClose={() => setBreakdownRecipe(null)}
      />

      <ScaleRecipeModal
        recipe={scaleRecipe}
        ingredients={ingredients}
        onClose={() => setScaleRecipe(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(recipeToDelete)}
        title="Delete Recipe?"
        message={`This will remove ${recipeToDelete?.name || 'this recipe'} from your recipe collection.`}
        confirmLabel="Delete Recipe"
        onCancel={() => setRecipeToDelete(null)}
        onConfirm={() => {
          onDelete(recipeToDelete.id);
          setRecipeToDelete(null);
        }}
      />
    </section>
  );
}
