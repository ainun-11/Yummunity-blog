import { faker } from '@faker-js/faker';
import { Author, Difficulty, Prisma, PrismaClient, Tier } from '@prisma/client';
import { amountFor, IngredientSource, packsFor, productsFor, UNIT } from './catalog';
import categoriesData from './data/categories.json';
import ingredientsData from './data/ingredients.json';
import recipesData from './data/recipes.json';

type SourceRecipe = (typeof recipesData)[number];

const prisma = new PrismaClient();
faker.seed(20240617);

const pick = <T>(items: readonly T[]) => faker.helpers.arrayElement(items);
const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const roundTo5 = (n: number) => Math.max(5, Math.round(n / 5) * 5);

const CITIES = [
  'Lisbon, Portugal', 'Bristol, UK', 'Melbourne, Australia', 'Toronto, Canada', 'Austin, USA',
  'Copenhagen, Denmark', 'Kraków, Poland', 'Hanoi, Vietnam', 'Kingston, Jamaica', 'Istanbul, Türkiye',
  'Valencia, Spain', 'Lyon, France', 'Bologna, Italy', 'Chiang Mai, Thailand', 'Mexico City, Mexico',
  'Edinburgh, UK', 'Portland, USA', 'Cape Town, South Africa', 'Osaka, Japan', 'Marrakech, Morocco',
  'Dublin, Ireland', 'Buenos Aires, Argentina', 'Bergen, Norway', 'Penang, Malaysia', 'Montreal, Canada',
  'Athens, Greece', 'Mumbai, India', 'Rotterdam, Netherlands', 'Brooklyn, USA', 'Seville, Spain',
];

const ROLES = [
  'Home cook', 'Pastry chef', 'Food writer', 'Recipe developer', 'Line cook', 'Baker',
  'Food stylist', 'Private chef', 'Cookbook author', 'Supper club host', 'Culinary student',
  'Market gardener',
];

const BIO_OPENERS = [
  'Cooks the food {pronoun} grew up with and writes it down before it gets lost.',
  'Spent a decade in restaurant kitchens before trading the pass for a home stove.',
  'Believes most weeknight dinners should need one pan and a decent playlist.',
  'Runs a small supper club and tests every recipe on very honest friends.',
  'Started baking during a long winter and never really stopped.',
  'Writes about markets, leftovers and the joy of cooking for a crowd.',
  'Learned to cook by watching a grandmother who never measured anything.',
  'Develops recipes for busy people who still care about flavour.',
];

const BIO_CLOSERS = [
  'Happiest with {cat} on the stove and the windows steamed up.',
  'You will find a lot of {cat} here, and no apologies for it.',
  'Currently obsessed with {cuisine} cooking and anything involving {ingredient}.',
  'Favourite thing to make for friends: something {cuisine}, always with extra {ingredient}.',
  'Will happily talk about {cuisine} food for longer than anyone asked.',
];

const CATEGORY_NOUN: Record<string, string> = {
  Beef: 'beef dish', Chicken: 'chicken dish', Dessert: 'dessert', Lamb: 'lamb dish',
  Miscellaneous: 'dish', Pasta: 'pasta', Pork: 'pork dish', Seafood: 'seafood dish',
  Side: 'side', Starter: 'starter', Vegan: 'vegan dish', Vegetarian: 'vegetarian dish',
  Breakfast: 'breakfast', Goat: 'goat dish',
};

const CATEGORY_PLURAL: Record<string, string> = {
  Beef: 'beef', Chicken: 'chicken', Dessert: 'desserts', Lamb: 'lamb', Miscellaneous: 'odds and ends',
  Pasta: 'pasta', Pork: 'pork', Seafood: 'seafood', Side: 'sides', Starter: 'small plates',
  Vegan: 'vegan cooking', Vegetarian: 'vegetarian cooking', Breakfast: 'breakfasts', Goat: 'goat curry',
};

const STAPLES = new Set([
  'salt', 'pepper', 'black pepper', 'water', 'oil', 'olive oil', 'vegetable oil', 'sunflower oil',
  'butter', 'unsalted butter', 'sugar', 'caster sugar', 'flour', 'plain flour', 'egg', 'eggs', 'milk',
  'icing sugar', 'baking powder', 'salt and pepper', 'ice', 'cold water', 'hot water', 'garlic',
  'onion', 'onions', 'canola oil', 'cooking spray',
]);

const EXCERPTS: { text: string; when?: (r: { total: number; cook: number; count: number }) => boolean }[] = [
  { text: 'A {cuisine} {noun} built around {i1}, {i2} and {i3}.' },
  { text: '{I1}, {i2} and {i3} do the heavy lifting in this {mood} {cuisine} {noun}.' },
  { text: 'Big flavour from a short list: {i1}, {i2} and not much else.', when: (r) => r.count <= 9 },
  { text: 'A {mood} {cuisine} favourite that comes together in about {total} minutes.', when: (r) => r.total <= 45 },
  { text: 'Comforting, generous and built for sharing. {I1} and {i2} lead the way.' },
  { text: 'Classic {cuisine} cooking with {i1}, {i2} and plenty of {i3}.' },
  { text: 'Worth every minute: {i1} and {i2}, cooked low and slow until tender.', when: (r) => r.cook >= 90 },
  { text: 'On the table in {total} minutes, with {i1} and {i2} doing most of the work.', when: (r) => r.total <= 30 },
  { text: 'A weekend project with a big payoff. Start with {i1} and {i2}, and take your time.', when: (r) => r.total >= 120 },
];

const MOODS = ['easygoing', 'bright', 'cosy', 'hearty', 'fresh', 'generous', 'simple', 'comforting'];

const COMMENTS = [
  'Made this on Sunday and it disappeared in minutes. Doubling it next time.',
  'The {ingredient} really makes it. I would not skip it.',
  'Followed it to the letter and it turned out perfectly. Thank you!',
  'Second time making this. I added a little more {ingredient} and loved it.',
  'Great weeknight option. Took me about {total} minutes start to finish.',
  'My kids asked for seconds, which never happens. Saving this one.',
  'I swapped in what I had in the fridge and it still worked beautifully.',
  'Lovely recipe. Clear steps and no fuss.',
  'This tastes just like the version I had in a little place years ago.',
  'Made it for a dinner party and everyone asked for the recipe.',
  'Really good, though I found it needed a pinch more salt at the end.',
  'The method for the {ingredient} is genius. Never thought to do it that way.',
  'Prepped everything the night before and it came together so quickly.',
  'Absolutely delicious. The leftovers were even better the next day.',
  'Simple, honest food. Exactly what I wanted tonight.',
  'I halved the recipe for two and it worked perfectly.',
  'Could I make this ahead and reheat it?',
  'Would this work without {ingredient}? I can never find it near me.',
  'How long does this keep in the fridge?',
  'Turned out a little dry for me, I think my oven runs hot. Will try again.',
  'Five stars. This is going into the regular rotation.',
  'Beautiful photos and an even better result.',
];

const AUTHOR_REPLIES = [
  'So glad you enjoyed it, {name}!',
  'Thank you {name}, that makes my day.',
  'Yes, it keeps well for two or three days in the fridge. Reheat it gently.',
  'Great question! You can leave it out, it will just be a little milder.',
  'Love that swap, I am going to try it myself.',
  'Totally fine to make it ahead. The flavours get even better overnight.',
];

const READER_REPLIES = [
  'Same here, it is a keeper.',
  'I had the same question!',
  'Tried it your way and it worked great.',
  'Agreed, the {ingredient} is the secret.',
  'Good tip, thanks for sharing.',
];

const fill = (template: string, vars: Record<string, string | number>) =>
  template
    .replace(/\{(\w+)\}/g, (_, key: string) => {
      const lower = key[0].toLowerCase() + key.slice(1);
      const value = String(vars[lower] ?? '');
      return key[0] === key[0].toUpperCase() ? value[0]?.toUpperCase() + value.slice(1) : value;
    })
    .replace(/\b([Aa]) ([AEIOUaeiou])/g, '$1n $2');

const LAST_NAMES = [
  'Okafor', 'Lindqvist', 'Moreau', 'Castillo', 'Nakamura', 'Brennan', 'Haddad', 'Rossi', 'Kowalski',
  'Fernandes', 'Achterberg', 'Nguyen', 'Mensah', 'Delgado', 'Whitfield', 'Petrov', 'Sato', 'Gallagher',
  'Ibrahim', 'Laurent', 'Novak', 'Marchetti', 'Abara', 'Holloway', 'Varga', 'Quinn', 'Demir', 'Santos',
  'Larsen', 'Bianchi', 'Okonkwo', 'Reyes', 'Fischer', 'Mahoney', 'Kaur', 'Albescu', 'Tanaka', 'Duarte',
  'Ellison', 'Barros', 'Sorensen', 'Chaudhry', 'Mbeki', 'Vidal', 'Hartmann', 'OConnell', 'Park', 'Russo',
].map((n) => (n === 'OConnell' ? "O'Connell" : n));

const FAVOURITE_INGREDIENTS = [
  'garlic', 'lemon', 'fresh chilli', 'brown butter', 'soft herbs', 'good olive oil', 'smoked paprika',
  'ginger', 'parmesan', 'cardamom', 'miso', 'tahini', 'saffron', 'lime', 'cumin',
];

function estimateTimes(recipe: SourceRecipe) {
  const text = recipe.steps.join(' ').toLowerCase();
  const durations: number[] = [];
  const pattern = /(\d+(?:\.\d+)?)(?:\s*(?:-|to|–)\s*(\d+(?:\.\d+)?))?\s*(hours?|hrs?|minutes?|mins?)\b/g;
  for (const match of text.matchAll(pattern)) {
    const value = Number(match[2] ?? match[1]);
    durations.push(match[3].startsWith('h') ? value * 60 : value);
  }
  const longest = Math.max(0, ...durations);
  const rest = durations.reduce((sum, d) => sum + d, 0) - longest;
  let cook = durations.length ? longest + rest * 0.5 : 15 + recipe.steps.length * 5;
  cook = Math.min(roundTo5(cook), 180);
  const prep = Math.min(roundTo5(recipe.ingredients.length * 1.5 + 5), 40);
  return { prep, cook, total: prep + cook };
}

function difficultyFor(recipe: SourceRecipe, total: number): Difficulty {
  const score = recipe.ingredients.length * 0.6 + recipe.steps.length * 0.8 + total / 25;
  if (score < 11) return 'EASY';
  if (score < 18) return 'MEDIUM';
  return 'HARD';
}

function servingsFor(recipe: SourceRecipe) {
  const match = recipe.steps.join(' ').match(/\bserves?\s+(\d{1,2})\b/i);
  if (match) return Math.min(Number(match[1]), 12);
  return pick([2, 4, 4, 4, 6, 6, 8]);
}

const lowerIngredient = (name: string) => name.toLowerCase();

async function main() {
  console.log('Clearing existing data…');
  await prisma.comment.deleteMany();
  await prisma.recipeIngredient.deleteMany();
  await prisma.recipe.deleteMany();
  await prisma.product.deleteMany();
  await prisma.ingredient.deleteMany();
  await prisma.author.deleteMany();
  await prisma.category.deleteMany();

  console.log('Seeding ingredients and products…');
  const sources = ingredientsData as IngredientSource[];
  await prisma.ingredient.createMany({
    data: sources.map((i) => ({
      name: i.name,
      slug: i.slug,
      image: i.image,
      aisle: i.aisle,
      unit: UNIT[i.unit],
      staple: i.staple,
      purchasable: i.purchasable,
      description: i.description,
    })),
  });
  const ingredientRows = await prisma.ingredient.findMany({ select: { id: true, slug: true } });
  const ingredientId = new Map(ingredientRows.map((i) => [i.slug, i.id]));
  await prisma.product.createMany({
    data: sources.flatMap((i) => productsFor(i, faker).map((p) => ({ ...p, ingredientId: ingredientId.get(i.slug)! }))),
  });
  const productRows = await prisma.product.findMany({ select: { id: true, ingredientId: true, tier: true, packSize: true, price: true } });
  const productsByIngredient = new Map<number, typeof productRows>();
  productRows.forEach((p) => productsByIngredient.set(p.ingredientId, [...(productsByIngredient.get(p.ingredientId) ?? []), p]));
  const sourceByKey = new Map(sources.map((i) => [i.key, i]));
  const ALIAS: Record<string, string> = { clove: 'cloves', 'tomato purée': 'tomato puree', carrot: 'carrots', 'gruyere cheese': 'gruyère', gruyere: 'gruyère' };
  const sourceFor = (name: string) => {
    const key = name.toLowerCase().trim();
    return sourceByKey.get(key) ?? sourceByKey.get(ALIAS[key] ?? '')!;
  };
  const COOK_TIER_WEIGHTS: { weight: number; value: Tier }[] = [
    { weight: 2, value: 'BUDGET' },
    { weight: 7, value: 'STANDARD' },
    { weight: 3, value: 'PREMIUM' },
    { weight: 1, value: 'SPECIALIST' },
  ];

  console.log('Seeding categories…');
  await prisma.category.createMany({ data: categoriesData });
  const categories = await prisma.category.findMany();
  const categoryId = new Map(categories.map((c) => [c.name, c.id]));

  console.log('Seeding authors…');
  const cuisines = [...new Set(recipesData.map((r) => r.cuisine))];
  const authorProfiles = Array.from({ length: 36 }, (_, i) => {
    const sex = i % 2 === 0 ? 'female' : 'male';

    const firstName = faker.person.firstName(sex);
    const lastName = LAST_NAMES[i];
    const favouriteCategories = faker.helpers.arrayElements(categoriesData.map((c) => c.name), 2);
    const favouriteCuisine = pick(cuisines);
    const bio = [
      fill(pick(BIO_OPENERS), { pronoun: sex === 'female' ? 'she' : 'he' }),
      fill(pick(BIO_CLOSERS), {
        cat: CATEGORY_PLURAL[favouriteCategories[0]] ?? favouriteCategories[0].toLowerCase(),
        cuisine: favouriteCuisine,
        ingredient: pick(FAVOURITE_INGREDIENTS),
      }),
    ].join(' ');

    return {
      data: {
        name: `${firstName} ${lastName}`,
        slug: slugify(`${firstName} ${lastName}`),
        role: pick(ROLES),
        location: pick(CITIES),
        bio,
        joinedAt: faker.date.between({ from: '2022-01-01', to: '2024-12-31' }),
      },
      favouriteCategories,
      favouriteCuisine,
    };
  });

  const authors: ((typeof authorProfiles)[number] & { record: Author })[] = [];
  for (const profile of authorProfiles) {
    authors.push({ ...profile, record: await prisma.author.create({ data: profile.data }) });
  }

  const authorFor = (recipe: SourceRecipe) => {
    const fans = authors.filter(
      (a) => a.favouriteCategories.includes(recipe.category) || a.favouriteCuisine === recipe.cuisine,
    );
    return faker.datatype.boolean({ probability: 0.8 }) && fans.length ? pick(fans) : pick(authors);
  };

  console.log(`Seeding ${recipesData.length} recipes…`);
  const now = new Date('2026-12-15T12:00:00Z');
  const recipeLines = new Map<string, { position: number; label: string; measure: string; amount: number | null; ingredientId: number; cookProductId: number | null }[]>();
  const recipeRows: Prisma.RecipeCreateManyInput[] = recipesData.map((recipe) => {
    const { prep, cook, total } = estimateTimes(recipe);
    const names = [...new Set(recipe.ingredients.map((i) => lowerIngredient(i.name)))];
    const hero = names.filter((n) => !STAPLES.has(n));
    const shuffled = faker.helpers.shuffle(hero.slice(0, 6));
    const [i1, i2] = [...shuffled, ...names.filter((n) => !hero.includes(n))];
    const i3 = shuffled[2];
    const shape = { total, cook, count: names.length };
    const template = pick(EXCERPTS.filter((e) => (!e.when || e.when(shape)) && (i3 || !e.text.includes('{i3}'))));
    const excerpt = fill(template.text, {
      cuisine: recipe.cuisine,
      noun: CATEGORY_NOUN[recipe.category] ?? 'dish',
      mood: pick(MOODS),
      total,
      i1: i1 ?? 'good ingredients',
      i2: i2 ?? 'a little care',
      i3: i3 ?? '',
    });
    const author = authorFor(recipe);
    const views = Math.round(Math.exp(faker.number.float({ min: 4.5, max: 10.5 })));
    const ratingCount = Math.round(views / faker.number.int({ min: 20, max: 60 }));

    const servings = servingsFor(recipe);
    const lines = recipe.ingredients.map((line, position) => {
      const source = sourceFor(line.name);
      const id = ingredientId.get(source.slug)!;
      const options = productsByIngredient.get(id) ?? [];
      let cookPick = undefined as (typeof options)[number] | undefined;
      if (options.length) {
        const wanted = faker.helpers.weightedArrayElement(COOK_TIER_WEIGHTS);
        cookPick = options.find((o) => o.tier === wanted) ?? options.find((o) => o.tier === 'STANDARD') ?? options[0];
      }
      return {
        position,
        label: line.name,
        measure: line.measure,
        amount: amountFor(line.measure, source),
        ingredientId: id,
        cookProductId: cookPick?.id ?? null,
        staple: source.staple,
        product: cookPick,
      };
    });
    let basketPrice = 0;
    let usedValue = 0;
    for (const line of lines) {
      if (!line.product) continue;
      const { price, packSize } = line.product;
      const share = line.amount ? Math.min(line.amount / packSize, packsFor(line.amount, packSize)) : 0.15;
      usedValue += share * price;
      if (!line.staple) basketPrice += packsFor(line.amount, packSize) * price;
    }
    recipeLines.set(recipe.slug, lines);

    return {
      title: recipe.title,
      slug: recipe.slug,
      basketPrice: Math.round(basketPrice * 100) / 100,
      costPerServing: Math.round((usedValue / servings) * 100) / 100,
      excerpt,
      image: recipe.image,
      cuisine: recipe.cuisine,
      prepMinutes: prep,
      cookMinutes: cook,
      totalMinutes: total,
      servings,
      difficulty: difficultyFor(recipe, total),
      steps: recipe.steps,
      tags: recipe.tags,
      video: recipe.video,
      views,
      rating: ratingCount ? Number(faker.number.float({ min: 3.7, max: 5, fractionDigits: 1 }).toFixed(1)) : 0,
      ratingCount,
      publishedAt: faker.date.between({ from: '2025-01-05', to: now }),
      authorId: author.record.id,
      categoryId: categoryId.get(recipe.category)!,
    };
  });

  const featuredSlugs = new Set(
    faker.helpers
      .arrayElements(
        recipeRows.filter((r) => (r.steps as string[]).length >= 4 && (r.rating ?? 0) >= 4.3),
        14,
      )
      .map((r) => r.slug),
  );
  recipeRows.forEach((r) => (r.featured = featuredSlugs.has(r.slug)));
  await prisma.recipe.createMany({ data: recipeRows });
  const recipeIds = new Map((await prisma.recipe.findMany({ select: { id: true, slug: true } })).map((r) => [r.slug, r.id]));
  await prisma.recipeIngredient.createMany({
    data: [...recipeLines].flatMap(([slug, lines]) =>
      lines.map(({ position, label, measure, amount, ingredientId: id, cookProductId }) => ({
        recipeId: recipeIds.get(slug)!,
        position,
        label,
        measure,
        amount,
        ingredientId: id,
        cookProductId,
      })),
    ),
  });

  console.log('Seeding comments…');
  const recipes = await prisma.recipe.findMany({
    select: { id: true, slug: true, totalMinutes: true, publishedAt: true, author: { select: { name: true } } },
  });
  const sourceIngredients = new Map(recipesData.map((r) => [r.slug, r.ingredients]));

  let commentCount = 0;
  for (const recipe of recipes) {
    const count = faker.helpers.weightedArrayElement([
      { weight: 3, value: 0 },
      { weight: 4, value: faker.number.int({ min: 1, max: 3 }) },
      { weight: 3, value: faker.number.int({ min: 4, max: 9 }) },
    ]);
    const ingredients = sourceIngredients.get(recipe.slug)!;
    const vars = () => ({
      ingredient: lowerIngredient(pick(ingredients.slice(0, 8)).name),
      total: recipe.totalMinutes,
    });

    for (let i = 0; i < count; i++) {
      const firstName = faker.person.firstName();
      const lastName = pick(LAST_NAMES);
      const createdAt = faker.date.between({ from: recipe.publishedAt, to: now });
      const parent = await prisma.comment.create({
        data: {
          recipeId: recipe.id,
          name: faker.datatype.boolean({ probability: 0.6 }) ? `${firstName} ${lastName[0]}.` : firstName,
          email: faker.internet.email({ firstName, lastName }).toLowerCase(),
          content: fill(pick(COMMENTS), vars()),
          createdAt,
        },
      });
      commentCount++;

      if (faker.datatype.boolean({ probability: 0.3 })) {
        const fromAuthor = faker.datatype.boolean({ probability: 0.6 });
        const replierFirst = faker.person.firstName();
        await prisma.comment.create({
          data: {
            recipeId: recipe.id,
            parentId: parent.id,
            name: fromAuthor ? recipe.author.name : replierFirst,
            email: fromAuthor
              ? 'kitchen@yummunity.example'
              : faker.internet.email({ firstName: replierFirst }).toLowerCase(),
            content: fill(pick(fromAuthor ? AUTHOR_REPLIES : READER_REPLIES), {
              ...vars(),
              name: parent.name.split(' ')[0],
            }),
            createdAt: faker.date.between({ from: createdAt, to: now }),
          },
        });
        commentCount++;
      }
    }
  }

  console.log(
    `Done: ${categories.length} categories, ${authors.length} authors, ${recipeRows.length} recipes, ${commentCount} comments, ${sources.length} ingredients, ${productRows.length} products.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
