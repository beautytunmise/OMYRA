import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export const useStore = create(
  persist(
    (set) => ({
      user: {
        name: "Tunmise Olayinka",
        email: "tunmise@omyra.demo",
        preferredCuisine: "West African",
        dietaryPreference: "Balanced",
        notifications: true,
      },
      authenticated: false,
      selectedRecipeId: "jollof-rice",
      originalIngredients: [],
      transformedIngredients: [],
      savedRecipes: [],
      savedTransformations: [],
      basket: [
        {
          id: "b1",
          name: "Brown rice",
          qty: "2 kg",
          category: "Grains",
          purchased: false,
        },
        {
          id: "b2",
          name: "Spinach",
          qty: "500 g",
          category: "Vegetables",
          purchased: false,
        },
        {
          id: "b3",
          name: "Black-eyed beans",
          qty: "1 kg",
          category: "Protein sources",
          purchased: true,
        },
      ],
      mealRecords: [],
      reminders: [],
      familyProfiles: [],
      setAuthenticated: (value) => set({ authenticated: value }),
      setSelectedRecipe: (recipe) =>
        set({
          selectedRecipeId: recipe.id,
          originalIngredients: structuredClone(recipe.ingredients),
          transformedIngredients: structuredClone(recipe.ingredients),
        }),
      setTransformedIngredients: (ingredients) =>
        set({ transformedIngredients: ingredients }),
      resetTransformation: () =>
        set((state) => ({
          transformedIngredients: structuredClone(state.originalIngredients),
        })),
      saveTransformation: (transformation) =>
        set((state) => ({
          savedTransformations: [transformation, ...state.savedTransformations],
        })),
      saveRecipe: (recipe) =>
        set((state) => ({
          savedRecipes: [
            recipe,
            ...state.savedRecipes.filter((item) => item.id !== recipe.id),
          ],
        })),
      removeSavedRecipe: (id) =>
        set((state) => ({
          savedRecipes: state.savedRecipes.filter((item) => item.id !== id),
        })),
      addBasketItem: (item) =>
        set((state) => ({ basket: [...state.basket, item] })),
      removeBasketItem: (id) =>
        set((state) => ({
          basket: state.basket.filter((item) => item.id !== id),
        })),
      toggleBasketItem: (id) =>
        set((state) => ({
          basket: state.basket.map((item) =>
            item.id === id ? { ...item, purchased: !item.purchased } : item,
          ),
        })),
      updateBasketItem: (id, updates) =>
        set((state) => ({
          basket: state.basket.map((item) =>
            item.id === id ? { ...item, ...updates } : item,
          ),
        })),
      clearPurchased: () =>
        set((state) => ({
          basket: state.basket.filter((item) => !item.purchased),
        })),
      addMealRecord: (record) =>
        set((state) => ({ mealRecords: [record, ...state.mealRecords] })),
      removeMealRecord: (id) =>
        set((state) => ({
          mealRecords: state.mealRecords.filter((item) => item.id !== id),
        })),
      addReminder: (reminder) =>
        set((state) => ({ reminders: [...state.reminders, reminder] })),
      updateReminder: (id, updates) =>
        set((state) => ({
          reminders: state.reminders.map((item) =>
            item.id === id ? { ...item, ...updates } : item,
          ),
        })),
      removeReminder: (id) =>
        set((state) => ({
          reminders: state.reminders.filter((item) => item.id !== id),
        })),
      addFamilyProfile: (profile) =>
        set((state) => ({
          familyProfiles: [...state.familyProfiles, profile],
        })),
      removeFamilyProfile: (id) =>
        set((state) => ({
          familyProfiles: state.familyProfiles.filter((item) => item.id !== id),
        })),
      updateProfile: (profile) =>
        set((state) => ({ user: { ...state.user, ...profile } })),
    }),
    {
      name: "omyra-workspace",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
