const usdaReference = "USDA FoodData Central generic food reference, values rounded per 100 g";

const referenceFood = (food) => ({
  ...food,
  referenceServing: 100,
  unit: "g",
  status: "USDA reference",
  source: "USDA FoodData Central",
  sourceReference: usdaReference,
  density: 1,
});

export const foodDatabase = [
  referenceFood({id:'rice-parboiled',name:'Parboiled rice',altNames:['long grain rice','converted rice'],category:'Grains',preparationState:'cooked',region:'Global',nutrition:{energy:123,protein:2.9,carbohydrates:26.1,fat:0.4,fibre:0.9}}),
  referenceFood({id:'tomato',name:'Tomato',altNames:['tomatoes'],category:'Vegetables',preparationState:'raw',region:'Global',nutrition:{energy:18,protein:0.9,carbohydrates:3.9,fat:0.2,fibre:1.2}}),
  referenceFood({id:'vegetable-oil',name:'Vegetable oil',altNames:['cooking oil'],category:'Oils and fats',preparationState:'liquid',region:'Global',nutrition:{energy:884,protein:0,carbohydrates:0,fat:100,fibre:0}}),
  referenceFood({id:'spinach',name:'Spinach',altNames:['greens'],category:'Vegetables',preparationState:'raw',region:'Global',nutrition:{energy:23,protein:2.9,carbohydrates:3.6,fat:0.4,fibre:2.2}}),
  referenceFood({id:'brown-rice',name:'Brown rice',altNames:['whole grain rice'],category:'Grains',preparationState:'cooked',region:'Global',nutrition:{energy:123,protein:2.7,carbohydrates:25.6,fat:1,fibre:1.6}}),
  referenceFood({id:'black-eyed-beans',name:'Black-eyed peas',altNames:['black-eyed beans','cowpea'],category:'Protein sources',preparationState:'cooked',region:'West Africa',nutrition:{energy:116,protein:7.7,carbohydrates:20.8,fat:0.5,fibre:6.5}}),
  referenceFood({id:'plantain',name:'Plantain',altNames:['ripe plantain'],category:'Fruits',preparationState:'raw',region:'West Africa',nutrition:{energy:122,protein:1.3,carbohydrates:31.9,fat:0.4,fibre:2.3}}),
  referenceFood({id:'broccoli',name:'Broccoli',altNames:['green broccoli'],category:'Vegetables',preparationState:'raw',region:'Global',nutrition:{energy:34,protein:2.8,carbohydrates:6.6,fat:0.4,fibre:2.6}}),
  referenceFood({id:'banana',name:'Banana',altNames:['dessert banana'],category:'Fruits',preparationState:'raw',region:'Global',nutrition:{energy:89,protein:1.1,carbohydrates:22.8,fat:0.3,fibre:2.6}}),
  referenceFood({id:'egg',name:'Whole egg',altNames:['egg','chicken egg'],category:'Protein sources',preparationState:'cooked',region:'Global',nutrition:{energy:155,protein:12.6,carbohydrates:1.1,fat:10.6,fibre:0}}),
  referenceFood({id:'chicken-breast',name:'Chicken breast',altNames:['chicken'],category:'Protein sources',preparationState:'cooked, skinless',region:'Global',nutrition:{energy:165,protein:31,carbohydrates:0,fat:3.6,fibre:0}}),
  referenceFood({id:'oats',name:'Oats',altNames:['rolled oats'],category:'Grains',preparationState:'dry',region:'Global',nutrition:{energy:379,protein:13.2,carbohydrates:67.7,fat:6.5,fibre:10.1}}),
  referenceFood({id:'avocado',name:'Avocado',altNames:['alligator pear'],category:'Fruits',preparationState:'raw',region:'Global',nutrition:{energy:160,protein:2,carbohydrates:8.5,fat:14.7,fibre:6.7}}),
  referenceFood({id:'sweet-potato',name:'Sweet potato',altNames:['yam'],category:'Vegetables',preparationState:'baked',region:'Global',nutrition:{energy:90,protein:2,carbohydrates:20.7,fat:0.2,fibre:3.3}}),
  referenceFood({id:'lentils',name:'Lentils',altNames:['lentil'],category:'Protein sources',preparationState:'cooked',region:'Global',nutrition:{energy:116,protein:9,carbohydrates:20.1,fat:0.4,fibre:7.9}}),
  referenceFood({id:'salmon',name:'Atlantic salmon',altNames:['salmon'],category:'Protein sources',preparationState:'cooked',region:'Global',nutrition:{energy:206,protein:22.1,carbohydrates:0,fat:12.4,fibre:0}}),
]

export function searchFoods(query = '') {
  const term = query.trim().toLowerCase()
  if (!term) return foodDatabase
  return foodDatabase.filter((food) => [food.name, food.category, food.preparationState, ...(food.altNames || [])].some((name) => name.toLowerCase().includes(term)))
}
