import { useState } from 'react';
import { motion } from 'framer-motion';
import { Edit3, Package, Plus, Trash2 } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import FieldError from '../components/FieldError';
import Modal from '../components/Modal';
import { formatCurrency } from '../utils/formatters';
import { createId } from '../utils/id';

const emptyForm = {
  name: '',
  cost: '',
};

function validateContainer(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Please add the container name.';
  if (!form.cost && form.cost !== 0) errors.cost = 'Please enter the container cost.';
  if (Number(form.cost) < 0) errors.cost = 'Cost cannot be negative.';
  return errors;
}

function ContainerForm({ initialValue, onSubmit, onCancel }) {
  const [form, setForm] = useState(initialValue || emptyForm);
  const [errors, setErrors] = useState({});

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateContainer(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    onSubmit({ ...form, name: form.name.trim(), cost: Number(form.cost) });
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div>
        <label className="field-label" htmlFor="container-name">
          Container Name
        </label>
        <input
          id="container-name"
          className="field-input"
          placeholder="Small Cake Box"
          value={form.name}
          onChange={(event) => updateField('name', event.target.value)}
        />
        <FieldError message={errors.name} />
      </div>
      <div>
        <label className="field-label" htmlFor="container-cost">
          Cost
        </label>
        <input
          id="container-cost"
          className="field-input"
          min="0"
          step="0.01"
          type="number"
          placeholder="25"
          value={form.cost}
          onChange={(event) => updateField('cost', event.target.value)}
        />
        <FieldError message={errors.cost} />
      </div>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button className="secondary-button" type="button" onClick={onCancel}>
          Cancel
        </button>
        <button className="primary-button" type="submit">
          Save Container
        </button>
      </div>
    </form>
  );
}

export default function ContainersPage({ containers, onCreate, onUpdate, onDelete }) {
  const [modalMode, setModalMode] = useState(null);
  const [editingContainer, setEditingContainer] = useState(null);
  const [containerToDelete, setContainerToDelete] = useState(null);

  const openCreateModal = () => {
    setEditingContainer(null);
    setModalMode('create');
  };

  const openEditModal = (container) => {
    setEditingContainer(container);
    setModalMode('edit');
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingContainer(null);
  };

  const handleSubmit = (payload) => {
    if (editingContainer) {
      onUpdate({ ...editingContainer, ...payload });
    } else {
      onCreate({ ...payload, id: createId('container'), createdAt: new Date().toISOString() });
    }
    closeModal();
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-bakery-cocoa">Packaging</p>
          <h2 className="font-display text-3xl font-extrabold text-bakery-espresso dark:text-bakery-cream">
            Containers
          </h2>
        </div>
        <button className="primary-button md:self-end" onClick={openCreateModal}>
          <Plus size={18} />
          Add Container
        </button>
      </div>

      {containers.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {containers.map((container) => (
            <motion.article
              key={container.id}
              className="soft-card p-4"
              layout
              whileHover={{ y: -3 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-bakery-caramel/25 text-bakery-cocoa">
                    <Package size={22} />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-bakery-espresso dark:text-bakery-cream">
                      {container.name}
                    </h3>
                    <p className="mt-1 text-2xl font-extrabold text-bakery-cocoa">
                      {formatCurrency(container.cost)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="icon-button" onClick={() => openEditModal(container)} aria-label={`Edit ${container.name}`}>
                    <Edit3 size={16} />
                  </button>
                  <button className="icon-button" onClick={() => setContainerToDelete(container)} aria-label={`Delete ${container.name}`}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Package}
          title="No containers yet"
          message="Add boxes, jars, trays, or wraps so recipes include packaging cost."
          action={
            <button className="primary-button" onClick={openCreateModal}>
              <Plus size={18} />
              Add Container
            </button>
          }
        />
      )}

      <Modal
        isOpen={Boolean(modalMode)}
        title={editingContainer ? 'Edit Container' : 'Add Container'}
        subtitle="Packaging cost is added to each recipe total."
        onClose={closeModal}
      >
        <ContainerForm initialValue={editingContainer || emptyForm} onSubmit={handleSubmit} onCancel={closeModal} />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(containerToDelete)}
        title="Delete Container?"
        message={`This will remove ${containerToDelete?.name || 'this container'} from your packaging list. Recipes using it will show no container selected.`}
        confirmLabel="Delete Container"
        onCancel={() => setContainerToDelete(null)}
        onConfirm={() => {
          onDelete(containerToDelete.id);
          setContainerToDelete(null);
        }}
      />
    </section>
  );
}
