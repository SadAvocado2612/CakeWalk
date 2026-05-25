import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Edit3, Plus, Search, Trash2, Wheat } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import FieldError from '../components/FieldError';
import Modal from '../components/Modal';
import { SUPPORTED_UNITS } from '../constants/units';
import { calculateCostPerUnit, getIngredientCostPerUnit, getIngredientCostUnit } from '../utils/calculations';
import { formatCurrency, formatNumber } from '../utils/formatters';
import { createId } from '../utils/id';

const emptyForm = {
  name: '',
  quantity: '',
  unit: 'kg',
  totalCost: '',
};

function validateIngredient(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Please add the ingredient name.';
  if (!form.quantity) errors.quantity = 'Please enter the quantity purchased.';
  if (Number(form.quantity) <= 0) errors.quantity = 'Quantity must be more than zero.';
  if (!form.totalCost && form.totalCost !== 0) errors.totalCost = 'Please enter the total cost.';
  if (Number(form.totalCost) < 0) errors.totalCost = 'Cost cannot be negative.';
  return errors;
}

function IngredientForm({ initialValue, onSubmit, onCancel }) {
  const [form, setForm] = useState(initialValue || emptyForm);
  const [errors, setErrors] = useState({});
  const costUnit = getIngredientCostUnit(form.unit);
  const costPerUnit = calculateCostPerUnit(form.quantity, form.totalCost, form.unit);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateIngredient(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    onSubmit({
      ...form,
      name: form.name.trim(),
      quantity: Number(form.quantity),
      totalCost: Number(form.totalCost),
      costUnit,
      costPerUnit,
    });
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div>
        <label className="field-label" htmlFor="ingredient-name">
          Ingredient Name
        </label>
        <input
          id="ingredient-name"
          className="field-input"
          placeholder="Sugar"
          value={form.name}
          onChange={(event) => updateField('name', event.target.value)}
        />
        <FieldError message={errors.name} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="field-label" htmlFor="ingredient-quantity">
            Quantity Purchased
          </label>
          <input
            id="ingredient-quantity"
            className="field-input"
            min="0"
            step="0.001"
            type="number"
            placeholder="5"
            value={form.quantity}
            onChange={(event) => updateField('quantity', event.target.value)}
          />
          <FieldError message={errors.quantity} />
        </div>
        <div>
          <label className="field-label" htmlFor="ingredient-unit">
            Unit
          </label>
          <select
            id="ingredient-unit"
            className="field-input"
            value={form.unit}
            onChange={(event) => updateField('unit', event.target.value)}
          >
            {SUPPORTED_UNITS.map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="ingredient-cost">
            Total Cost
          </label>
          <input
            id="ingredient-cost"
            className="field-input"
            min="0"
            step="0.01"
            type="number"
            placeholder="250"
            value={form.totalCost}
            onChange={(event) => updateField('totalCost', event.target.value)}
          />
          <FieldError message={errors.totalCost} />
        </div>
      </div>
      <div className="rounded-lg bg-white/70 p-4 text-sm font-semibold text-bakery-espresso dark:bg-white/5 dark:text-bakery-cream">
        Cost per unit: {formatCurrency(costPerUnit)} per {costUnit}
      </div>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button className="secondary-button" type="button" onClick={onCancel}>
          Cancel
        </button>
        <button className="primary-button" type="submit">
          Save Ingredient
        </button>
      </div>
    </form>
  );
}

export default function IngredientsPage({ ingredients, onCreate, onUpdate, onDelete }) {
  const [query, setQuery] = useState('');
  const [modalMode, setModalMode] = useState(null);
  const [editingIngredient, setEditingIngredient] = useState(null);
  const [ingredientToDelete, setIngredientToDelete] = useState(null);

  const filteredIngredients = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return ingredients;
    return ingredients.filter((ingredient) => ingredient.name.toLowerCase().includes(normalizedQuery));
  }, [ingredients, query]);

  const openCreateModal = () => {
    setEditingIngredient(null);
    setModalMode('create');
  };

  const openEditModal = (ingredient) => {
    setEditingIngredient(ingredient);
    setModalMode('edit');
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingIngredient(null);
  };

  const handleSubmit = (payload) => {
    if (editingIngredient) {
      onUpdate({ ...editingIngredient, ...payload });
    } else {
      onCreate({ ...payload, id: createId('ingredient'), createdAt: new Date().toISOString() });
    }
    closeModal();
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-bakery-cocoa">Pantry</p>
          <h2 className="font-display text-3xl font-extrabold text-bakery-espresso dark:text-bakery-cream">
            Ingredients
          </h2>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-bakery-cocoa" size={18} />
            <input
              className="field-input pl-10 sm:w-72"
              placeholder="Search ingredients"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <button className="primary-button" onClick={openCreateModal}>
            <Plus size={18} />
            Add Ingredient
          </button>
        </div>
      </div>

      {filteredIngredients.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredIngredients.map((ingredient) => (
            <motion.article
              key={ingredient.id}
              className="soft-card p-4"
              layout
              whileHover={{ y: -3 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-bakery-mint/20 text-bakery-mint">
                    <Wheat size={22} />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-bakery-espresso dark:text-bakery-cream">
                      {ingredient.name}
                    </h3>
                    <p className="text-sm text-bakery-cocoa dark:text-bakery-biscuit">
                      {formatNumber(ingredient.quantity)} {ingredient.unit} purchased
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="icon-button" onClick={() => openEditModal(ingredient)} aria-label={`Edit ${ingredient.name}`}>
                    <Edit3 size={16} />
                  </button>
                  <button className="icon-button" onClick={() => setIngredientToDelete(ingredient)} aria-label={`Delete ${ingredient.name}`}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-bakery-cream p-3 dark:bg-white/5">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-bakery-cocoa">Total</p>
                  <p className="mt-1 font-extrabold text-bakery-espresso dark:text-bakery-cream">
                    {formatCurrency(ingredient.totalCost)}
                  </p>
                </div>
                <div className="rounded-lg bg-bakery-cream p-3 dark:bg-white/5">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-bakery-cocoa">Per Unit</p>
                  <p className="mt-1 font-extrabold text-bakery-espresso dark:text-bakery-cream">
                    {formatCurrency(getIngredientCostPerUnit(ingredient))} / {getIngredientCostUnit(ingredient)}
                  </p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Wheat}
          title={query ? 'No matching ingredients' : 'Your pantry is ready'}
          message={query ? 'Try another name from your bakery shelf.' : 'Add your first ingredient and the app will calculate cost per unit.'}
          action={
            !query ? (
              <button className="primary-button" onClick={openCreateModal}>
                <Plus size={18} />
                Add Ingredient
              </button>
            ) : null
          }
        />
      )}

      <Modal
        isOpen={Boolean(modalMode)}
        title={editingIngredient ? 'Edit Ingredient' : 'Add Ingredient'}
        subtitle="Cost per unit is calculated automatically."
        onClose={closeModal}
      >
        <IngredientForm initialValue={editingIngredient || emptyForm} onSubmit={handleSubmit} onCancel={closeModal} />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(ingredientToDelete)}
        title="Delete Ingredient?"
        message={`This will remove ${ingredientToDelete?.name || 'this ingredient'} from your ingredient list. Recipes using it will show it as missing.`}
        confirmLabel="Delete Ingredient"
        onCancel={() => setIngredientToDelete(null)}
        onConfirm={() => {
          onDelete(ingredientToDelete.id);
          setIngredientToDelete(null);
        }}
      />
    </section>
  );
}
