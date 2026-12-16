// The recipe collection. To add a recipe, add an entry to RECIPES.
//
// Steps 1–3: the recipe IS the dose (each biscuit, muffin or pancake carries a
// set amount of milk), so only official iMAP / Allergy UK recipes belong here,
// with their quantities unchanged. Methods are summarised in our own words.
//
// Steps 4–6: any recipe works, as long as it says how much cheese, yoghurt or
// milk is in one portion.

export type Tag = 'Egg-free' | 'Wheat-free option' | 'Freezable' | 'Savoury' | 'Sweet' | 'No cooking';

export interface Recipe {
  id: string;
  /** Ladder step index (0 = Step 1). */
  step: number;
  title: string;
  makes: string;
  /** What one portion counts as on the ladder. */
  dose: string;
  time?: string;
  tags: Tag[];
  ingredients: string[];
  method: string[];
  tips?: string[];
  source?: { label: string; url: string };
}

export const ALLERGY_UK_PDF = 'https://www.allergyuk.org/wp-content/uploads/2025/11/FINAL_Milk_Ladder_Recipes-Dec-2025.pdf';
const OFFICIAL = { label: 'Adapted from Allergy UK milk ladder recipes (Dec 2025), originally by the iMAP team', url: ALLERGY_UK_PDF };

const WHEAT_FREE_NOTE =
  'Wheat-free / gluten-free flour works, but add xanthan gum as listed (unless your flour mix already has it). Different flours hold milk differently, so stick with one flour, and if you switch, start with a smaller amount.';

/** General advice from the Allergy UK recipe sheet, in our own words. */
export const GOOD_TO_KNOW = [
  'Use white wheat flour first if she can have wheat. Wholemeal can come later, once white versions are going well.',
  'Start with dairy-free spread. Real butter adds a little extra milk, so save it for when she is doing well.',
  'Batch-cook and freeze. Defrost overnight in the fridge and serve cold or at room temperature: never re-heat, as that changes the milk protein.',
  "Skimmed milk powder is only needed in small amounts: ask friends or family, or a refill shop, rather than buying a big tub.",
];

export const RECIPES: Recipe[] = [
  // ---------------------------------------------------------------- Step 1
  {
    id: 'savoury-biscuits-fresh-milk',
    step: 0,
    title: 'Savoury biscuits with fresh milk',
    makes: '15 biscuits',
    dose: '1 biscuit = 1 biscuit dose',
    time: '20 min + 30 min chilling',
    tags: ['Egg-free', 'Wheat-free option', 'Freezable', 'Savoury'],
    ingredients: [
      '50g dairy-free spread (or butter)',
      '110g plain flour, plus a little extra if needed',
      '1 tbsp (15ml) fresh milk',
      'Optional: 1 tsp–1 tbsp sugar, for sweeter biscuits',
      'Optional: a pinch of salt (older children only)',
      'If using wheat-free flour: 1g (¼ tsp) xanthan gum',
    ],
    method: [
      'Heat the oven to 160–180°C fan. Use the lower end if you add sugar, so they don’t over-brown.',
      'Beat the spread with the milk (and sugar, if using) until smooth, so the milk is spread evenly.',
      'Work in the flour (and salt) bit by bit until you have a soft dough that isn’t sticky. Add a little more flour if it sticks.',
      'Shape into a ball or log, wrap, and chill for 30 minutes.',
      'Cut into exactly 15 equal pieces. Roll each into a ball and flatten to about 2–3mm, or roll out the dough and cut 15 small rectangles.',
      'Bake on a lined tray for 10–15 minutes, until just golden at the edges.',
      'Cool fully on a rack. Keep in an airtight tin for a few days, or freeze.',
    ],
    tips: ['Cutting exactly 15 pieces matters: that is what keeps each biscuit to one dose.', WHEAT_FREE_NOTE],
    source: OFFICIAL,
  },
  {
    id: 'semi-sweet-fruit-biscuits',
    step: 0,
    title: 'Semi-sweet fruit biscuits',
    makes: '20 biscuits',
    dose: '1 biscuit = 1 biscuit dose',
    time: '25 min + 30 min chilling',
    tags: ['Egg-free', 'Wheat-free option', 'Freezable', 'Sweet'],
    ingredients: [
      '125g (1 cup) plain wheat flour, or wheat-free / gluten-free flour',
      '50g cold dairy-free spread (or butter)',
      '50–75g puréed, mashed or grated fruit (apple, banana or pear)',
      '2g (1 tsp) skimmed or non-fat milk powder',
      'Optional: a few drops of alcohol-free vanilla extract',
      'If using wheat-free flour: 1g (¼ tsp) xanthan gum',
    ],
    method: [
      'Heat the oven to 180°C.',
      'Mix the flour, milk powder (and xanthan gum, if using) in a bowl.',
      'Rub in the cold spread with your fingertips until it looks like breadcrumbs.',
      'Stir in the vanilla and fruit until it comes together into a flat ball. Add a little more fruit if it’s dry.',
      'Wrap and chill for at least 30 minutes.',
      'Roll out and cut into exactly 20 small finger-shaped strips.',
      'Bake for 10–15 minutes until golden brown, then cool on a rack.',
    ],
    tips: ['Freeze, then defrost in the fridge. Don’t re-heat.', WHEAT_FREE_NOTE],
    source: OFFICIAL,
  },
  {
    id: 'cheesy-savoury-biscuits',
    step: 0,
    title: '“Cheesy” savoury biscuits',
    makes: '20 biscuits',
    dose: '1 biscuit = 1 biscuit dose',
    time: '25 min + 30 min chilling',
    tags: ['Egg-free', 'Wheat-free option', 'Freezable', 'Savoury'],
    ingredients: [
      '125g (1 cup) plain wheat flour, or wheat-free / gluten-free flour',
      '50g cold dairy-free spread (or butter)',
      '40g (⅓ cup) grated dairy-free cheese',
      '2g (1 tsp) skimmed or non-fat milk powder',
      '10ml (2 tsp) water, plus a little more if needed',
      'If using wheat-free flour: 1g (¼ tsp) xanthan gum',
    ],
    method: [
      'Heat the oven to 180°C.',
      'Mix the flour, milk powder (and xanthan gum, if using) in a bowl.',
      'Rub in the cold spread until it looks like breadcrumbs.',
      'Stir in the dairy-free cheese and the water and bring it together into a flat ball.',
      'Wrap and chill for at least 30 minutes.',
      'Roll out and cut into exactly 20 small finger-shaped strips.',
      'Bake for 10–15 minutes until golden brown, then cool on a rack.',
    ],
    tips: ['Use dairy-free cheese here: real cheese would add a lot more milk.', WHEAT_FREE_NOTE],
    source: OFFICIAL,
  },

  // ---------------------------------------------------------------- Step 2
  {
    id: 'semi-sweet-muffins',
    step: 1,
    title: 'Plain semi-sweet muffins',
    makes: '10 muffins',
    dose: '1 muffin = 1 muffin dose',
    time: '30 min',
    tags: ['Egg-free', 'Wheat-free option', 'Freezable', 'Sweet'],
    ingredients: [
      '250g (2 cups) plain wheat flour, or wheat-free / gluten-free flour',
      '10g (2½ tsp) baking powder (check it’s wheat-free if needed)',
      '25g (2 level tbsp) sugar',
      'A pinch of salt',
      '50ml (¼ cup) vegetable oil',
      '250ml (1 cup) milk',
      '110g finely chopped, mashed or grated fruit (apple, banana or pear)',
      'Optional: a few drops of alcohol-free vanilla extract',
      'If using wheat-free flour: 3g (½ tsp) xanthan gum',
      'Option with egg: add 1 medium egg and use 30ml (2 tbsp) oil instead',
    ],
    method: [
      'Heat the oven to 180°C fan (200°C without fan).',
      'Mix the flour, baking powder, sugar and salt (and xanthan gum) in a large bowl.',
      'Whisk the milk and oil together in a jug (with the egg and vanilla, if using).',
      'Pour the wet mix into the dry, stir until just combined, then fold in the fruit.',
      'Share evenly between 10 muffin cases.',
      'Bake for 15–20 minutes (18–20 with egg) until a skewer comes out clean.',
      'Cool on a rack.',
    ],
    tips: ['Share the mix evenly between exactly 10 cases: each muffin is one dose.', WHEAT_FREE_NOTE],
    source: OFFICIAL,
  },
  {
    id: 'cheesy-muffins',
    step: 1,
    title: 'Savoury “cheesy” muffins',
    makes: '10 muffins',
    dose: '1 muffin = 1 muffin dose',
    time: '30 min',
    tags: ['Egg-free', 'Wheat-free option', 'Freezable', 'Savoury'],
    ingredients: [
      '250g (2 cups) plain wheat flour, or wheat-free / gluten-free flour',
      '10g (2½ tsp) baking powder (check it’s wheat-free if needed)',
      'A pinch of salt',
      '50ml (¼ cup) vegetable oil',
      '250ml (1 cup) milk',
      '60g (½ cup) grated dairy-free cheese',
      'Optional: a handful of chopped spinach, grated carrot or courgette',
      'If using wheat-free flour: 3g (½ tsp) xanthan gum',
      'Option with egg: add 1 medium egg and use 30ml (2 tbsp) oil instead',
    ],
    method: [
      'Heat the oven to 180°C fan (200°C without fan).',
      'Mix the flour, baking powder and salt (and xanthan gum) in a large bowl.',
      'Whisk the milk and oil together (with the egg, if using).',
      'Pour into the dry mix, stir, then fold in the dairy-free cheese and any veg. Add a splash of water if it’s stiff.',
      'Share evenly between 10 muffin cases.',
      'Bake for 15–20 minutes (18–20 with egg) until a skewer comes out clean, apart from melted cheese.',
      'Cool on a rack.',
    ],
    tips: [WHEAT_FREE_NOTE],
    source: OFFICIAL,
  },
  {
    id: 'soda-bread-rolls',
    step: 1,
    title: 'Soda bread rolls',
    makes: '10 rolls',
    dose: '1 roll = 1 muffin dose',
    time: '30 min',
    tags: ['Egg-free', 'Wheat-free option', 'Freezable', 'Savoury'],
    ingredients: [
      '250g plain wheat flour, or wheat-free flour',
      '250ml milk',
      '1 tsp (about 3–4g) bicarbonate of soda',
      '1 tbsp (about 15ml) apple cider vinegar',
      'Optional: herbs, or a pinch of salt or sugar',
      'If using wheat-free flour: 3g (½ tsp) xanthan gum',
    ],
    method: [
      'Heat the oven to 180°C fan (200°C without fan).',
      'Stir the vinegar into the milk in a small bowl.',
      'Mix the flour, bicarbonate of soda (and salt, sugar, herbs, xanthan gum) in a large bowl.',
      'Add the milk mixture and stir gently until just combined. Don’t overmix.',
      'Share evenly between 10 muffin cases.',
      'Bake for 15–20 minutes until golden and a skewer comes out clean.',
      'Cool a little and serve warm or at room temperature.',
    ],
    tips: ['Once white rolls are going well, wholemeal flour can be tried.', 'Freeze, defrost in the fridge, and don’t re-heat.'],
    source: OFFICIAL,
  },

  // ---------------------------------------------------------------- Step 3
  {
    id: 'pancakes',
    step: 2,
    title: 'Thin pancakes',
    makes: '6 thin, crêpe-style pancakes',
    dose: '1 pancake = 1 pancake dose',
    time: '30 min + optional resting',
    tags: ['Egg-free', 'Wheat-free option', 'Freezable', 'Sweet'],
    ingredients: [
      '125g (1 cup) plain wheat flour, or wheat-free / gluten-free flour',
      '10g (2½ tsp) baking powder (leave out if using egg)',
      'A pinch of salt',
      '30ml (2 tbsp) vegetable oil, plus extra for the pan',
      '250ml (1 cup) milk',
      '50ml (¼ cup) water, adjusted so the batter is thin like single cream',
      'Option with egg: leave out the baking powder, add 1 large egg and use about 75ml water',
    ],
    method: [
      'Whisk the milk, water and oil (and egg, if using). Gradually sift in the flour, baking powder and salt, whisking until smooth and thin.',
      'If it’s too thick, add water a tablespoon at a time. Let it rest for 20–30 minutes if you can.',
      'Heat a little oil in a frying pan. Egg-free batter needs a slightly hotter pan; with egg, use medium heat.',
      'Pour in a small ladle of batter and swirl to coat the base thinly.',
      'Cook 1–2 minutes until the edges lift and the base is golden, flip, and cook the other side briefly.',
      'Repeat to make 6, oiling the pan as needed.',
    ],
    tips: ['Make exactly 6 pancakes from the batch so each one is one dose.', 'Stack between sheets of baking paper to freeze.'],
    source: OFFICIAL,
  },
  {
    id: 'oven-baked-mash',
    step: 2,
    title: 'Oven-baked mashed potato',
    makes: '1 portion',
    dose: '1 portion = 1 pancake dose',
    time: '1 hour',
    tags: ['Egg-free', 'Savoury'],
    ingredients: ['1 small potato (about 100g), peeled and chopped', '2½–3 tbsp (40–45ml) milk', 'A dot (5g) of dairy-free spread or butter'],
    method: [
      'Heat the oven to 180°C fan (200°C without fan).',
      'Boil the potato until tender, 15–20 minutes.',
      'Drain well and mash with the milk and spread until smooth.',
      'Spread in an ovenproof dish or on a lined tray and bake for about 40 minutes, uncovered or loosely covered with foil, until lightly golden on top.',
    ],
    tips: ['A good savoury swap for pancakes: one portion has about the same milk as one pancake.'],
    source: OFFICIAL,
  },

  // ---------------------------------------------------------------- Step 4
  {
    id: 'cheesy-pasta',
    step: 3,
    title: 'Cheesy pasta stars',
    makes: '1 portion',
    dose: 'Uses up to 15g cheese: weigh it to match today’s dose',
    time: '15 min',
    tags: ['Egg-free', 'Savoury'],
    ingredients: [
      '30–40g small pasta shapes',
      'Cheddar, finely grated: weigh to today’s dose (5g, 10g or 15g)',
      'A handful of peas or finely chopped broccoli',
      'A little dairy-free spread or olive oil',
    ],
    method: [
      'Cook the pasta, adding the peas or broccoli for the last 3 minutes.',
      'Drain and stir through a little spread or oil.',
      'Stir in the weighed cheese while the pasta is hot so it melts.',
      'Cool a little before serving.',
    ],
    tips: ['Weigh the cheese on kitchen scales: grated cheese is easy to over-pile.'],
  },
  {
    id: 'cheese-toast-fingers',
    step: 3,
    title: 'Cheese on toast fingers',
    makes: '1 portion',
    dose: 'Uses up to 15g cheese: weigh it to match today’s dose',
    time: '10 min',
    tags: ['Egg-free', 'Savoury'],
    ingredients: ['1 slice of bread', 'Cheddar, grated: weigh to today’s dose', 'Optional: a few slices of tomato'],
    method: [
      'Lightly toast the bread on both sides under the grill.',
      'Scatter over the weighed cheese (and tomato, if using).',
      'Grill until the cheese is bubbling.',
      'Cool, then cut into fingers.',
    ],
  },
  {
    id: 'mini-pitta-pizza',
    step: 3,
    title: 'Mini pitta pizzas',
    makes: '1 portion',
    dose: 'Uses up to 15g cheese: weigh it to match today’s dose',
    time: '15 min',
    tags: ['Egg-free', 'Savoury'],
    ingredients: [
      '1 mini pitta bread (check it’s milk-free)',
      '1 tbsp passata or tomato purée',
      'Cheddar or mozzarella, grated: weigh to today’s dose',
      'Optional toppings: sweetcorn, chopped peppers, mushrooms',
    ],
    method: [
      'Heat the oven to 200°C (180°C fan).',
      'Spread the passata over the pitta, add any toppings, then the weighed cheese.',
      'Bake for 8–10 minutes until the cheese is melted and golden.',
      'Cool and cut into strips.',
    ],
    tips: ['Cheese baked on pizza counts towards Step 4 on the iMAP sheet.'],
  },

  // ---------------------------------------------------------------- Step 5
  {
    id: 'yoghurt-fruit-pot',
    step: 4,
    title: 'Yoghurt and fruit pot',
    makes: '1 pot',
    dose: 'Uses up to 125ml yoghurt: measure to today’s dose',
    time: '5 min',
    tags: ['Egg-free', 'Sweet', 'No cooking'],
    ingredients: [
      'Plain or Greek-style yoghurt: measure to today’s dose (30ml, 60ml or 125ml)',
      'Soft fruit: chopped banana, berries or grated apple',
      'Optional: a crumbled Step 1 biscuit on top',
    ],
    method: ['Measure the yoghurt into a small bowl.', 'Stir in or top with the fruit.', 'Add a crumbled biscuit for crunch, if you like.'],
  },
  {
    id: 'overnight-oats',
    step: 4,
    title: 'Overnight yoghurt oats',
    makes: '1 portion',
    dose: 'Uses up to 125ml yoghurt: measure to today’s dose',
    time: '5 min + overnight',
    tags: ['Egg-free', 'Sweet', 'No cooking'],
    ingredients: [
      '3 tbsp porridge oats',
      'Yoghurt: measure to today’s dose',
      '2–3 tbsp her usual milk alternative or water',
      'Mashed banana or grated apple',
    ],
    method: [
      'Stir the oats, measured yoghurt, milk alternative and fruit together in a small pot.',
      'Cover and leave in the fridge overnight.',
      'Stir and serve cold in the morning.',
    ],
  },
  {
    id: 'yoghurt-lollies',
    step: 4,
    title: 'Yoghurt berry lollies',
    makes: '4 mini lollies',
    dose: 'Each lolly holds about 30ml yoghurt',
    time: '10 min + freezing',
    tags: ['Egg-free', 'Sweet', 'No cooking'],
    ingredients: ['125ml plain yoghurt', 'A handful of soft berries, mashed', 'Optional: a little mashed banana for sweetness'],
    method: [
      'Swirl the berries (and banana) through the yoghurt.',
      'Spoon into 4 mini lolly moulds, about 30ml each, and freeze until solid.',
      'Run the mould under warm water for a few seconds to release.',
    ],
    tips: ['Count each lolly as about 30ml when you log it.'],
  },

  // ---------------------------------------------------------------- Step 6
  {
    id: 'milky-porridge',
    step: 5,
    title: 'Milky porridge',
    makes: '1 portion',
    dose: 'Uses up to 200ml milk: measure to today’s dose',
    time: '10 min',
    tags: ['Egg-free', 'Sweet'],
    ingredients: ['3–4 tbsp porridge oats', 'Whole cow’s milk: measure to today’s dose', 'Water, to make up the liquid if needed', 'Mashed banana or fruit purée'],
    method: [
      'Put the oats and measured milk in a small pan (add water if you need more liquid).',
      'Simmer, stirring, for 4–5 minutes until thick and creamy.',
      'Stir in the fruit and cool before serving.',
    ],
  },
  {
    id: 'banana-milkshake',
    step: 5,
    title: 'Banana milkshake',
    makes: '1 cup',
    dose: 'Uses up to 200ml milk: measure to today’s dose',
    time: '5 min',
    tags: ['Egg-free', 'Sweet', 'No cooking'],
    ingredients: ['Whole cow’s milk: measure to today’s dose', '½ ripe banana', 'Optional: a few berries'],
    method: ['Blend the measured milk with the banana (and berries) until smooth.', 'Serve straight away in her cup.'],
  },
  {
    id: 'mixed-bottle',
    step: 5,
    title: 'Mixing milk into her usual drink',
    makes: '1 drink',
    dose: 'Start at 100ml cow’s milk, building to 200ml',
    time: '2 min',
    tags: ['Egg-free', 'No cooking'],
    ingredients: ['Her usual milk alternative or formula', 'Fresh pasteurised cow’s milk (or suitable infant formula): measure to today’s dose'],
    method: [
      'Measure today’s amount of cow’s milk.',
      'Mix it into her usual bottle or cup of milk alternative.',
      'As doses go up, swap more of the alternative for cow’s milk until it’s all cow’s milk.',
    ],
    tips: ['This follows the iMAP sheet for Step 6. UHT and sterilised milk are fine too once fresh milk is going well.'],
  },
];

export const TAGS: Tag[] = ['Egg-free', 'Wheat-free option', 'Freezable', 'Savoury', 'Sweet', 'No cooking'];
