export const recipes = [
  { id:'jollof-rice', name:'Jollof Rice', cuisine:'Nigerian', category:'Nigerian Meals', time:45, servings:4, image:'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?auto=format&fit=crop&w=900&q=85', description:'A fragrant West African tomato rice dish, served with vegetables and a source of protein.', status:'Illustrative demo data', ingredients:[
    {id:'rice',name:'Parboiled rice',qty:300,unit:'g',nutrition:{energy:1080,protein:24,carbs:234,fat:3.6,fibre:3}},
    {id:'tomato',name:'Tomato & pepper blend',qty:300,unit:'g',nutrition:{energy:66,protein:3,carbs:14,fat:0.8,fibre:4}},
    {id:'oil',name:'Vegetable oil',qty:30,unit:'ml',nutrition:{energy:265,protein:0,carbs:0,fat:30,fibre:0}},
    {id:'peas',name:'Mixed vegetables',qty:150,unit:'g',nutrition:{energy:90,protein:5,carbs:18,fat:0.6,fibre:6}}
  ]},
  { id:'efo-riro', name:'Efo Riro', cuisine:'Nigerian', category:'Vegetarian', time:35, servings:3, image:'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85', description:'A rich spinach stew layered with peppers, tomatoes and herbs.', status:'Illustrative demo data', ingredients:[
    {id:'spinach',name:'Spinach',qty:400,unit:'g',nutrition:{energy:92,protein:12,carbs:15,fat:1.6,fibre:8}},
    {id:'tomato',name:'Tomato & pepper blend',qty:250,unit:'g',nutrition:{energy:55,protein:2.5,carbs:12,fat:0.7,fibre:3.5}},
    {id:'oil',name:'Palm oil',qty:25,unit:'ml',nutrition:{energy:220,protein:0,carbs:0,fat:25,fibre:0}},
    {id:'fish',name:'Dried fish',qty:100,unit:'g',nutrition:{energy:290,protein:42,carbs:0,fat:13,fibre:0}}
  ]},
  { id:'beans-plantain', name:'Beans & Plantain', cuisine:'West African', category:'West African Meals', time:50, servings:4, image:'https://images.unsplash.com/photo-1565299507177-b0ac66763828?auto=format&fit=crop&w=900&q=85', description:'Protein-rich beans served with ripe plantain for a balanced, familiar meal.', status:'Illustrative demo data', ingredients:[
    {id:'beans',name:'Cooked black-eyed beans',qty:500,unit:'g',nutrition:{energy:590,protein:40,carbs:105,fat:2.5,fibre:25}},
    {id:'plantain',name:'Ripe plantain',qty:400,unit:'g',nutrition:{energy:476,protein:4,carbs:122,fat:1.2,fibre:9.2}},
    {id:'oil',name:'Vegetable oil',qty:20,unit:'ml',nutrition:{energy:177,protein:0,carbs:0,fat:20,fibre:0}}
  ]},
  { id:'moi-moi', name:'Moi Moi', cuisine:'Nigerian', category:'High Protein', time:60, servings:6, image:'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=85', description:'Steamed bean pudding enriched with peppers and aromatic seasonings.', status:'Illustrative demo data', ingredients:[
    {id:'beans',name:'Peeled brown beans',qty:500,unit:'g',nutrition:{energy:625,protein:45,carbs:112,fat:3,fibre:27}},
    {id:'pepper',name:'Red pepper blend',qty:180,unit:'g',nutrition:{energy:55,protein:2,carbs:11,fat:0.6,fibre:3}},
    {id:'oil',name:'Vegetable oil',qty:25,unit:'ml',nutrition:{energy:221,protein:0,carbs:0,fat:25,fibre:0}},
    {id:'eggs',name:'Egg',qty:100,unit:'g',nutrition:{energy:143,protein:13,carbs:1,fat:10,fibre:0}}
  ]},
  { id:'vegetable-stir-fry', name:'Vegetable Stir Fry', cuisine:'Asian', category:'Asian Cuisine', time:20, servings:2, image:'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85', description:'A crisp vegetable stir-fry with a light sesame and soy dressing.', status:'Illustrative demo data', ingredients:[
    {id:'broccoli',name:'Broccoli',qty:250,unit:'g',nutrition:{energy:85,protein:7,carbs:17,fat:1,fibre:7}},
    {id:'pepper',name:'Mixed peppers',qty:200,unit:'g',nutrition:{energy:62,protein:2,carbs:12,fat:0.4,fibre:4}},
    {id:'oil',name:'Sesame oil',qty:15,unit:'ml',nutrition:{energy:133,protein:0,carbs:0,fat:15,fibre:0}}
  ]}
]

import { calculateRecipeNutrition } from '../services/nutrition/nutritionCalculator.js'

export const calculateRecipe = (ingredients) => {
  const totals = calculateRecipeNutrition(ingredients)
  return {energy:totals.energy??0, protein:totals.protein??0, carbs:totals.carbohydrates??0, fat:totals.fat??0, fibre:totals.fibre??0}
}
