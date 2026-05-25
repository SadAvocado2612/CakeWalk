import { useEffect, useMemo, useState } from 'react';
import AppShell from './components/AppShell';
import SummaryCards from './components/SummaryCards';
import ToastHost from './components/ToastHost';
import { initialData } from './data/sampleData';
import { useLocalStorage } from './hooks/useLocalStorage';
import ContainersPage from './pages/ContainersPage';
import IngredientsPage from './pages/IngredientsPage';
import RecipesPage from './pages/RecipesPage';
import { createId } from './utils/id';

const STORAGE_KEY = 'offbeat-bakery-data-v1';

export default function App() {
  const [data, setData] = useLocalStorage(STORAGE_KEY, initialData);
  const [activeTab, setActiveTab] = useState('ingredients');
  const [toasts, setToasts] = useState([]);
  const [isDark, setIsDark] = useLocalStorage('offbeat-bakery-theme-dark', false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', Boolean(isDark));
  }, [isDark]);

  const counts = useMemo(
    () => ({
      ingredients: data.ingredients.length,
      containers: data.containers.length,
      recipes: data.recipes.length,
    }),
    [data],
  );

  const notify = (message) => {
    const id = createId('toast');
    setToasts((current) => [...current, { id, message }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 2600);
  };

  const createIngredient = (ingredient) => {
    setData((current) => ({ ...current, ingredients: [ingredient, ...current.ingredients] }));
    notify('Ingredient added');
  };

  const updateIngredient = (ingredient) => {
    setData((current) => ({
      ...current,
      ingredients: current.ingredients.map((item) => (item.id === ingredient.id ? ingredient : item)),
    }));
    notify('Ingredient updated');
  };

  const deleteIngredient = (ingredientId) => {
    setData((current) => ({
      ...current,
      ingredients: current.ingredients.filter((ingredient) => ingredient.id !== ingredientId),
    }));
    notify('Ingredient deleted');
  };

  const createContainer = (container) => {
    setData((current) => ({ ...current, containers: [container, ...current.containers] }));
    notify('Container added');
  };

  const updateContainer = (container) => {
    setData((current) => ({
      ...current,
      containers: current.containers.map((item) => (item.id === container.id ? container : item)),
    }));
    notify('Container updated');
  };

  const deleteContainer = (containerId) => {
    setData((current) => ({
      ...current,
      containers: current.containers.filter((container) => container.id !== containerId),
    }));
    notify('Container deleted');
  };

  const createRecipe = (recipe) => {
    setData((current) => ({ ...current, recipes: [recipe, ...current.recipes] }));
    notify('Recipe added');
  };

  const updateRecipe = (recipe) => {
    setData((current) => ({
      ...current,
      recipes: current.recipes.map((item) => (item.id === recipe.id ? recipe : item)),
    }));
    notify('Recipe updated');
  };

  const deleteRecipe = (recipeId) => {
    setData((current) => ({
      ...current,
      recipes: current.recipes.filter((recipe) => recipe.id !== recipeId),
    }));
    notify('Recipe deleted');
  };

  const duplicateRecipe = (recipe) => {
    const duplicate = {
      ...recipe,
      id: createId('recipe'),
      name: `${recipe.name} Copy`,
      createdAt: new Date().toISOString(),
    };
    setData((current) => ({ ...current, recipes: [duplicate, ...current.recipes] }));
    notify('Recipe duplicated');
  };

  return (
    <AppShell
      activeTab={activeTab}
      onTabChange={setActiveTab}
      isDark={isDark}
      onToggleDark={() => setIsDark((current) => !current)}
    >
      <div className="space-y-6">
        <SummaryCards counts={counts} />

        {activeTab === 'ingredients' ? (
          <IngredientsPage
            ingredients={data.ingredients}
            onCreate={createIngredient}
            onUpdate={updateIngredient}
            onDelete={deleteIngredient}
          />
        ) : null}

        {activeTab === 'containers' ? (
          <ContainersPage
            containers={data.containers}
            onCreate={createContainer}
            onUpdate={updateContainer}
            onDelete={deleteContainer}
          />
        ) : null}

        {activeTab === 'recipes' ? (
          <RecipesPage
            recipes={data.recipes}
            ingredients={data.ingredients}
            containers={data.containers}
            onCreate={createRecipe}
            onUpdate={updateRecipe}
            onDelete={deleteRecipe}
            onDuplicate={duplicateRecipe}
          />
        ) : null}
      </div>
      <ToastHost toasts={toasts} />
    </AppShell>
  );
}
