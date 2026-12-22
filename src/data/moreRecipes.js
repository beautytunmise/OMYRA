import jollofImage from '../assets/recipes/jollof-rice.jpg'
import efoImage from '../assets/recipes/efo-riro.jpg'
import akaraImage from '../assets/recipes/akara.jpg'
import egusiImage from '../assets/recipes/egusi-soup.jpg'
import suyaImage from '../assets/recipes/suya.jpg'

const fallbackPhoto = { jollof: jollofImage, greens: efoImage, beans: akaraImage, soup: egusiImage, grill: suyaImage }
const localImages = import.meta.glob('../assets/recipes/more/*.jpg', { eager: true, query: '?url', import: 'default' })
const dish = (id,name,cuisine,category,time,servings,description,image,ingredients) => ({id,name,cuisine,category,time,servings,description,image:localImages[`../assets/recipes/more/${id}.jpg`] || fallbackPhoto[image],status:'Traditional dish',ingredients})
const item = (id,name,qty,energy,protein,carbs,fat,fibre=0) => ({id,name,qty,unit:'g',nutrition:{energy,protein,carbs,fat,fibre}})

export const moreRecipes = [
 dish('pepper-soup','Pepper Soup','Nigerian','Soups and stews',55,4,'A light, hot broth seasoned with pepper soup spices and meat.','soup',[item('goat','Goat meat',500,1100,105,0,75),item('stock','Onion, pepper and spices',120,35,1,8,0)]),
 dish('fried-rice','Nigerian Fried Rice','Nigerian','Rice dishes',55,4,'Rice stir-fried with mixed vegetables, liver and seasoning.','jollof',[item('rice','Cooked long-grain rice',600,780,16,168,2),item('veg','Mixed vegetables',250,90,5,18,1),item('liver','Beef liver',150,250,39,6,8)]),
 dish('ofada-rice','Ofada Rice and Ayamase','Nigerian','Rice dishes',70,4,'Locally grown brown rice served with spicy green pepper sauce.','jollof',[item('rice','Ofada rice, cooked',600,738,16,154,6),item('pepper','Green pepper and onion',350,105,4,24,1),item('egg','Boiled egg',200,286,25,2,19)]),
 dish('pounded-yam-egusi','Pounded Yam with Egusi','Nigerian','Soups and stews',80,4,'Smooth pounded yam served with melon-seed egusi soup.','soup',[item('yam','Yam, boiled',600,708,9,168,1),item('egusi','Ground melon seeds',150,885,45,17,75),item('greens','Leafy greens',300,69,9,11,1)]),
 dish('eba-okro','Eba with Okro Soup','Nigerian','Soups and stews',60,4,'Cassava garri swallow served with an okra-based soup.','greens',[item('garri','Garri, prepared',500,850,5,205,1),item('okra','Okra',300,99,6,22,1),item('fish','Catfish',250,275,45,0,10)]),
 dish('amala-ewedu','Amala with Ewedu','Nigerian','Soups and stews',60,4,'Yam-flour amala with jute-leaf ewedu and peppered stew.','greens',[item('amala','Yam flour, prepared',500,600,7,140,1),item('ewedu','Jute leaves',300,90,8,15,1),item('beef','Beef stew',250,625,65,0,40)]),
 dish('tuwo-shinkafa','Tuwo Shinkafa','Northern Nigerian','Rice dishes',65,4,'Soft rice flour swallow served with a vegetable or meat soup.','jollof',[item('rice','Rice flour, prepared',600,720,14,160,2),item('greens','Leafy vegetable soup',400,140,10,22,4)]),
 dish('kilishi','Kilishi','Nigerian','Grilled dishes',180,4,'Thin dried beef coated in pepper, peanut and spice paste.','grill',[item('beef','Lean beef',500,1250,130,0,80),item('peanuts','Ground peanuts',60,340,16,10,29)]),
 dish('dodo','Dodo','Nigerian','Side dishes',25,4,'Ripe plantain slices fried until browned and tender.','beans',[item('plantain','Ripe plantain',500,610,5,160,2),item('oil','Oil absorbed during frying',30,265,0,0,30)]),
 dish('yam-pottage','Yam Pottage','Nigerian','One-pot meals',50,4,'Yam cooked down with tomatoes, peppers, onion and palm oil.','soup',[item('yam','Yam',700,826,10,196,1),item('tomato','Tomato and pepper',300,78,4,17,1),item('oil','Palm oil',25,221,0,0,25)]),
 dish('beans-porridge','Beans Porridge','Nigerian','Bean dishes',75,4,'Tender beans simmered with peppers, onion and palm oil.','beans',[item('beans','Black-eyed peas, boiled',600,708,48,126,3),item('tomato','Tomato and pepper',250,65,3,14,1),item('oil','Palm oil',25,221,0,0,25)]),
 dish('plantain-porridge','Plantain Porridge','Nigerian','One-pot meals',45,4,'Green plantain cooked in a savoury pepper and vegetable broth.','beans',[item('plantain','Green plantain',600,732,6,192,2),item('greens','Leafy vegetables',250,58,8,9,1),item('oil','Palm oil',20,177,0,0,20)]),
 dish('garden-egg-sauce','Garden Egg Sauce','Nigerian','Vegetable dishes',40,4,'Cooked African eggplant sauce with tomato, pepper, onion and fish.','greens',[item('eggplant','Garden egg',500,125,5,29,1),item('fish','Smoked fish',200,400,50,0,20),item('oil','Palm oil',20,177,0,0,20)]),
 dish('banga-soup','Banga Soup','Nigerian','Soups and stews',80,4,'Delta-style palm-fruit soup with meat, fish and aromatic spices.','soup',[item('palm','Palm fruit extract',400,720,4,32,72),item('fish','Assorted fish',300,330,54,0,12),item('beef','Beef',200,500,52,0,32)]),
 dish('nsala-soup','Nsala Soup','Igbo Nigerian','Soups and stews',60,4,'Light white soup made with fish, yam thickener and aromatic spices.','soup',[item('fish','Catfish',500,550,90,0,20),item('yam','Yam',250,295,4,70,0),item('pepper','Pepper and onion',150,45,2,10,0)]),
 dish('ukwa','Ugba and Ukpaka','Igbo Nigerian','Salads and sides',35,4,'African breadfruit seeds and shredded oil bean mixed with vegetables and spices.','beans',[item('ukwa','African breadfruit seeds',300,900,24,120,42),item('ugba','Oil bean',150,450,18,18,36),item('onion','Onion and pepper',100,32,1,7,0)]),
 dish('masa','Masa','Northern Nigerian','Breakfast dishes',90,4,'Fermented rice cakes cooked in a mould and served with sauce.','jollof',[item('rice','Rice batter',500,615,13,135,2),item('egg','Egg',100,143,13,1,10),item('oil','Oil for cooking',20,177,0,0,20)]),
 dish('chin-chin','Chin Chin','Nigerian','Snacks',50,8,'Small crisp fried dough pieces lightly sweetened and spiced.','beans',[item('flour','Wheat flour',400,1456,40,304,4),item('sugar','Sugar',100,387,0,100,0),item('oil','Oil absorbed during frying',40,354,0,0,40)]),
 dish('puff-puff','Puff-Puff','Nigerian','Snacks',60,8,'Soft, lightly sweetened yeast dough balls fried until golden.','beans',[item('flour','Wheat flour',400,1456,40,304,4),item('sugar','Sugar',80,310,0,80,0),item('oil','Oil absorbed during frying',50,442,0,0,50)])
]
