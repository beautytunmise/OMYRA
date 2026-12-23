import jollofRiceImage from '../assets/recipes/jollof-rice.jpg'
import efoRiroImage from '../assets/recipes/efo-riro.jpg'
import beansPlantainImage from '../assets/recipes/beans-plantain.jpg'
import moiMoiImage from '../assets/recipes/moi-moi.jpg'
import stirFryImage from '../assets/recipes/vegetable-stir-fry.jpg'
import akaraImage from '../assets/recipes/akara.jpg'
import egusiImage from '../assets/recipes/egusi-soup.jpg'
import suyaImage from '../assets/recipes/suya.jpg'
import { moreRecipes } from './moreRecipes.js'
import { calculateRecipeNutrition } from '../services/nutrition/nutritionCalculator.js'
import { convertToGrams } from '../services/nutrition/unitConverter.js'

export const recipes = [
{id:'jollof-rice',name:'Jollof Rice',cuisine:'West African',category:'Rice dishes',time:60,servings:4,image:'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?auto=format&fit=crop&w=900&q=85',description:'West African one-pot rice cooked in seasoned tomato, onion and pepper base, served with chicken.',status:'Traditional dish',ingredients:[{id:'rice',name:'Parboiled long-grain rice',qty:300,unit:'g',nutrition:{energy:1080,protein:24,carbs:234,fat:3.6,fibre:3}},{id:'tomato',name:'Tomatoes, onion and red pepper',qty:400,unit:'g',nutrition:{energy:104,protein:4.4,carbs:22,fat:.8,fibre:6}},{id:'oil',name:'Vegetable oil',qty:30,unit:'ml',nutrition:{energy:265,protein:0,carbs:0,fat:30,fibre:0}},{id:'chicken',name:'Roasted chicken thigh',qty:400,unit:'g',nutrition:{energy:836,protein:104,carbs:0,fat:44,fibre:0}}]},
{id:'efo-riro',name:'Efo Riro',cuisine:'Nigerian',category:'Soups and stews',time:50,servings:4,image:'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85',description:'Nigerian spinach stew made with peppers, tomatoes, palm oil and smoked fish.',status:'Traditional dish',ingredients:[{id:'spinach',name:'Spinach, cooked',qty:500,unit:'g',nutrition:{energy:115,protein:14.5,carbs:18,fat:2,fibre:10}},{id:'tomato',name:'Tomatoes, onion and pepper',qty:350,unit:'g',nutrition:{energy:91,protein:4,carbs:19,fat:.7,fibre:5}},{id:'oil',name:'Palm oil',qty:30,unit:'ml',nutrition:{energy:265,protein:0,carbs:0,fat:30,fibre:0}},{id:'fish',name:'Smoked mackerel',qty:250,unit:'g',nutrition:{energy:513,protein:62,carbs:0,fat:28,fibre:0}}]},
{id:'beans-plantain',name:'Beans and Fried Plantain',cuisine:'Nigerian',category:'West African meals',time:75,servings:4,image:'https://images.unsplash.com/photo-1565299507177-b0ac66763828?auto=format&fit=crop&w=900&q=85',description:'Cooked black-eyed beans served with ripe plantain fried until golden.',status:'Traditional dish',ingredients:[{id:'beans',name:'Black-eyed peas, boiled',qty:500,unit:'g',nutrition:{energy:590,protein:40,carbs:105,fat:2.5,fibre:25}},{id:'plantain',name:'Ripe plantain',qty:400,unit:'g',nutrition:{energy:488,protein:4,carbs:128,fat:1.2,fibre:9.2}},{id:'oil',name:'Vegetable oil',qty:30,unit:'ml',nutrition:{energy:265,protein:0,carbs:0,fat:30,fibre:0}}]},
{id:'moi-moi',name:'Moi Moi',cuisine:'Nigerian',category:'Bean dishes',time:90,servings:6,image:'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=85',description:'Savoury Nigerian steamed bean pudding made from blended peeled black-eyed peas, peppers and onion.',status:'Traditional dish',ingredients:[{id:'beans',name:'Black-eyed peas, dry',qty:500,unit:'g',nutrition:{energy:1665,protein:120,carbs:300,fat:5,fibre:55}},{id:'pepper',name:'Red bell pepper and onion',qty:250,unit:'g',nutrition:{energy:75,protein:2.5,carbs:17,fat:.6,fibre:5}},{id:'oil',name:'Vegetable oil',qty:30,unit:'ml',nutrition:{energy:265,protein:0,carbs:0,fat:30,fibre:0}},{id:'eggs',name:'Hard-boiled egg',qty:150,unit:'g',nutrition:{energy:215,protein:19,carbs:1.7,fat:15,fibre:0}}]},
{id:'vegetable-stir-fry',name:'Vegetable Stir-Fry',cuisine:'Chinese-inspired',category:'Vegetable dishes',time:25,servings:2,image:'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85',description:'Mixed vegetables quickly cooked in a wok with garlic, ginger, soy sauce and sesame oil.',status:'Established dish',ingredients:[{id:'broccoli',name:'Broccoli',qty:250,unit:'g',nutrition:{energy:85,protein:7,carbs:17,fat:1,fibre:7}},{id:'pepper',name:'Bell peppers',qty:200,unit:'g',nutrition:{energy:62,protein:2,carbs:12,fat:.4,fibre:4}},{id:'carrot',name:'Carrot',qty:120,unit:'g',nutrition:{energy:49,protein:1.1,carbs:11.5,fat:.3,fibre:3.4}},{id:'oil',name:'Sesame oil',qty:15,unit:'ml',nutrition:{energy:133,protein:0,carbs:0,fat:15,fibre:0}}]}
,{id:'akara',name:'Akara',cuisine:'Nigerian',category:'Bean dishes',time:45,servings:4,image:'',description:'Crisp Nigerian bean fritters made from peeled black-eyed peas blended with onion and pepper.',status:'Traditional dish',ingredients:[{id:'beans',name:'Black-eyed peas, dry',qty:300,unit:'g',nutrition:{energy:999,protein:72,carbs:180,fat:3,fibre:33}},{id:'pepper',name:'Onion and pepper',qty:150,unit:'g',nutrition:{energy:45,protein:1.5,carbs:10,fat:.3,fibre:2.5}},{id:'oil',name:'Vegetable oil absorbed during frying',qty:45,unit:'ml',nutrition:{energy:398,protein:0,carbs:0,fat:45,fibre:0}}]},
{id:'egusi-soup',name:'Egusi Soup',cuisine:'Nigerian',category:'Soups and stews',time:70,servings:4,image:'',description:'A thick Nigerian soup made with ground melon seeds, leafy vegetables, palm oil and meat or fish.',status:'Traditional dish',ingredients:[{id:'egusi',name:'Ground melon seeds',qty:150,unit:'g',nutrition:{energy:885,protein:45,carbs:16.5,fat:75,fibre:8}},{id:'greens',name:'Leafy greens, cooked',qty:400,unit:'g',nutrition:{energy:92,protein:12,carbs:15,fat:1.6,fibre:8}},{id:'oil',name:'Palm oil',qty:30,unit:'ml',nutrition:{energy:265,protein:0,carbs:0,fat:30,fibre:0}},{id:'beef',name:'Beef, cooked',qty:300,unit:'g',nutrition:{energy:750,protein:78,carbs:0,fat:48,fibre:0}}]},
{id:'suya',name:'Suya',cuisine:'Nigerian',category:'Grilled dishes',time:45,servings:4,image:'',description:'Thinly sliced beef coated in yaji spice and grilled, traditionally served with onions and tomatoes.',status:'Traditional dish',ingredients:[{id:'beef',name:'Lean beef, sliced',qty:600,unit:'g',nutrition:{energy:1500,protein:156,carbs:0,fat:96,fibre:0}},{id:'peanuts',name:'Ground roasted peanuts',qty:80,unit:'g',nutrition:{energy:454,protein:20.8,carbs:13.6,fat:39.2,fibre:6.8}},{id:'onion',name:'Sliced onion and tomato',qty:200,unit:'g',nutrition:{energy:42,protein:2,carbs:9,fat:.4,fibre:2.5}}]},
...moreRecipes
]

const localImages = { 'jollof-rice': jollofRiceImage, 'efo-riro': efoRiroImage, 'beans-plantain': beansPlantainImage, 'moi-moi': moiMoiImage, 'vegetable-stir-fry': stirFryImage, akara: akaraImage, 'egusi-soup': egusiImage, suya: suyaImage }
const normalizeIngredientNutrition = (ingredient) => {
	const grams = convertToGrams(ingredient.qty, ingredient.unit || 'g', ingredient.density ?? 1)
	if (!Number.isFinite(grams) || grams <= 0) return ingredient
	const scale = 100 / grams
	return {
		...ingredient,
		nutrition: Object.fromEntries(Object.entries(ingredient.nutrition || {}).map(([key, value]) => [
			key,
			typeof value === 'number' ? value * scale : value,
		])),
	}
}

recipes.forEach((recipe) => {
	recipe.ingredients = recipe.ingredients.map(normalizeIngredientNutrition)
	if (localImages[recipe.id]) recipe.image = localImages[recipe.id]
})

export const calculateRecipe = (ingredients) => { const totals=calculateRecipeNutrition(ingredients); return {energy:totals.energy??0,protein:totals.protein??0,carbs:totals.carbohydrates??0,fat:totals.fat??0,fibre:totals.fibre??0} }
export const calculateRecipePerServing = (recipe) => {
	const totals = calculateRecipe(recipe.ingredients)
	const servings = Math.max(Number(recipe.servings) || 1, 1)
	return Object.fromEntries(Object.entries(totals).map(([key, value]) => [key, value / servings]))
}
