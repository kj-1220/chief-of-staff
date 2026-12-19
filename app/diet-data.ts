import {originalFitnessPhases} from './data';
export type Food = [string,string,number,number,number,number];
export type Recipe = {ingredients:string[];steps:string[];servings:number};
export type Meal = {foods:Food[];recipe?:Recipe};
export type DietPhase = {id:string;meals:Meal[];groceries:[string,string,string][]};
const mealPlans:DietPhase[] = [
  {
    "id": "fitness-2",
    "meals": [
      {
        "foods": [
          [
            "Low-fat Greek yogurt",
            "1 cup",
            170,
            24,
            9,
            4
          ],
          [
            "Psyllium husk",
            "1 scoop",
            20,
            0,
            5,
            0
          ],
          [
            "Hard-boiled eggs",
            "3 eggs",
            234,
            18.9,
            1.8,
            15.9
          ],
          [
            "Strawberries",
            "1 cup, halved",
            49,
            1,
            11.7,
            0.5
          ],
          [
            "Whey protein",
            "1 scoop",
            120,
            24,
            3,
            1
          ]
        ]
      },
      {
        "foods": [
          [
            "Tuna",
            "1 can",
            100,
            22,
            0,
            1
          ],
          [
            "Seasoned potato",
            "1 medium",
            161,
            4.3,
            36.6,
            0.2
          ],
          [
            "Zucchini",
            "1 cup",
            21,
            1.5,
            3.9,
            0.4
          ]
        ]
      },
      {
        "foods": [
          [
            "Ground turkey 85/15",
            "8 oz",
            460,
            38,
            0,
            34
          ],
          [
            "Seasoned potato",
            "1 medium",
            161,
            4.3,
            36.6,
            0.2
          ],
          [
            "Spinach",
            "1 cup",
            7,
            0.9,
            1.1,
            0.1
          ]
        ]
      },
      {
        "foods": [
          [
            "Almonds",
            "10 almonds",
            71,
            2.6,
            2.6,
            6.1
          ],
          [
            "Whey protein",
            "1 scoop",
            120,
            24,
            3,
            1
          ],
          [
            "Almond milk (unsweetened)",
            "1 cup",
            30,
            1,
            1,
            2.5
          ]
        ]
      }
    ],
    "groceries": [
      [
        "Protein & dairy",
        "Tuna",
        "7 cans"
      ],
      [
        "Protein & dairy",
        "85/15 ground turkey",
        "3½ lb"
      ],
      [
        "Protein & dairy",
        "Eggs",
        "21"
      ],
      [
        "Protein & dairy",
        "Low-fat Greek yogurt",
        "7 cups"
      ],
      [
        "Protein & dairy",
        "Unsweetened almond milk",
        "7 cups"
      ],
      [
        "Produce",
        "Strawberries",
        "7 cups, halved"
      ],
      [
        "Produce",
        "Potatoes",
        "14 medium"
      ],
      [
        "Produce",
        "Zucchini",
        "7 cups"
      ],
      [
        "Produce",
        "Spinach",
        "7 cups"
      ],
      [
        "Grains & pantry",
        "Almonds",
        "70"
      ],
      [
        "Grains & pantry",
        "Whey protein",
        "14 scoops"
      ],
      [
        "Grains & pantry",
        "Psyllium husk",
        "7 scoops"
      ],
      [
        "Seasonings",
        "Potato seasoning",
        "As needed"
      ]
    ]
  },
  {
    "id": "fitness-3",
    "meals": [
      {
        "foods": [
          [
            "Chocolate Peanut Butter Protein Smoothie",
            "1 serving",
            442,
            50,
            36.5,
            12.8
          ],
          [
            "Scrambled eggs",
            "3 eggs",
            216,
            19,
            1,
            14.4
          ],
          [
            "Wheat toast",
            "2 slices",
            160,
            8,
            28,
            2
          ]
        ],
        "recipe": {
          "ingredients": [
            "1 cup 1% milk",
            "1½ scoops chocolate whey protein",
            "1 tbsp natural peanut butter",
            "½ frozen banana",
            "1 tbsp unsweetened cocoa powder",
            "Ice and water as needed"
          ],
          "steps": [
            "Blend milk, whey, peanut butter, banana, cocoa and ice until smooth.",
            "Add water to reach desired consistency.",
            "Serve with three scrambled eggs and two slices of wheat toast."
          ],
          "servings": 1
        }
      },
      {
        "foods": [
          [
            "Greek Lemon Chicken Bowl",
            "1/7 batch",
            526.3,
            61.1,
            40.3,
            13
          ]
        ],
        "recipe": {
          "ingredients": [
            "3½ lb raw boneless, skinless chicken breast",
            "3½ cups cooked brown rice",
            "3 large cucumbers, chopped",
            "2 pints cherry tomatoes, halved",
            "1 large red onion, sliced",
            "7 tbsp crumbled feta",
            "1 cup nonfat Greek yogurt",
            "5 lemons",
            "7 garlic cloves, minced",
            "2 tbsp olive oil total",
            "2 tbsp dried oregano",
            "1 small bunch fresh dill",
            "Salt and black pepper"
          ],
          "steps": [
            "Mix juice of 3 lemons, 5 minced garlic cloves, oregano, 1 tbsp olive oil, salt and pepper. Coat chicken and marinate at least 30 minutes.",
            "Bake at 425°F until thickest part reaches 165°F, or grill/pan-cook. Rest before slicing.",
            "Mix Greek yogurt with juice of 1–2 lemons, remaining garlic, chopped dill, salt and pepper.",
            "Divide rice among 7 containers. Add sliced chicken.",
            "Keep cucumber, tomato, onion, feta and yogurt sauce separate if prepping more than 3–4 days ahead; add after reheating."
          ],
          "servings": 7
        }
      },
      {
        "foods": [
          [
            "Spicy Black Bean & Sweet Potato Chili",
            "1/7 batch",
            484.9,
            31.2,
            83.7,
            4.1
          ]
        ],
        "recipe": {
          "ingredients": [
            "3 cans black beans (15 oz each), drained and rinsed",
            "1½ cups dry red lentils, rinsed",
            "1 cup dry TVP",
            "2 medium sweet potatoes, peeled and diced",
            "1 large yellow onion, diced",
            "2 bell peppers, diced",
            "2 jalapeños, minced",
            "4 garlic cloves, minced",
            "2 cans fire-roasted diced tomatoes (14.5 oz each)",
            "1 can crushed tomatoes (28 oz)",
            "4 cups low-sodium vegetable broth",
            "1 cup frozen corn",
            "2 chipotle peppers in adobo, minced, plus 1 tbsp adobo sauce",
            "2 tbsp chili powder",
            "2 tsp smoked paprika",
            "2 tsp ground cumin",
            "½–1 tsp cayenne",
            "1 tbsp olive oil",
            "Salt, black pepper, lime and cilantro"
          ],
          "steps": [
            "Heat olive oil in a large Dutch oven. Cook onion, peppers and jalapeños 5–6 minutes. Add garlic for 30 seconds.",
            "Add chili powder, paprika, cumin, cayenne and chipotle; stir 30 seconds.",
            "Add sweet potatoes, lentils, tomatoes and broth. Bring to a boil, then simmer 20 minutes.",
            "Add black beans, corn and TVP. Simmer 10–15 minutes more, adding water if needed, until lentils and sweet potatoes are tender.",
            "Finish with lime, cilantro, salt and pepper. Portion into 7 containers."
          ],
          "servings": 7
        }
      },
      {
        "foods": [
          [
            "Almonds",
            "10 almonds",
            71,
            2.6,
            2.6,
            6.1
          ],
          [
            "Whey protein",
            "1 scoop",
            120,
            24,
            3,
            1
          ],
          [
            "Almond milk (unsweetened)",
            "1 cup",
            30,
            1,
            1,
            2.5
          ]
        ]
      }
    ],
    "groceries": [
      [
        "Protein & dairy",
        "Eggs",
        "21 eggs"
      ],
      [
        "Protein & dairy",
        "1% milk",
        "7 cups"
      ],
      [
        "Protein & dairy",
        "Unsweetened almond milk",
        "7 cups"
      ],
      [
        "Produce",
        "Bananas",
        "3½"
      ],
      [
        "Grains & pantry",
        "Whole wheat bread",
        "14 slices"
      ],
      [
        "Grains & pantry",
        "Natural peanut butter",
        "7 tbsp"
      ],
      [
        "Grains & pantry",
        "Unsweetened cocoa",
        "7 tbsp"
      ],
      [
        "Grains & pantry",
        "Almonds",
        "70 almonds"
      ],
      [
        "Grains & pantry",
        "Whey protein",
        "17½ scoops"
      ],
      [
        "Protein & dairy",
        "Chicken breast",
        "3½ lb"
      ],
      [
        "Protein & dairy",
        "Nonfat Greek yogurt",
        "1 cup"
      ],
      [
        "Protein & dairy",
        "Feta",
        "7 tbsp"
      ],
      [
        "Produce",
        "Cucumbers",
        "3 large"
      ],
      [
        "Produce",
        "Cherry tomatoes",
        "2 pints"
      ],
      [
        "Produce",
        "Red onion",
        "1 large"
      ],
      [
        "Produce",
        "Yellow onion",
        "1 large"
      ],
      [
        "Produce",
        "Lemons",
        "5"
      ],
      [
        "Produce",
        "Garlic",
        "11 cloves"
      ],
      [
        "Produce",
        "Fresh dill",
        "1 small bunch"
      ],
      [
        "Produce",
        "Sweet potatoes",
        "2 medium"
      ],
      [
        "Produce",
        "Bell peppers",
        "2"
      ],
      [
        "Produce",
        "Jalapeños",
        "2"
      ],
      [
        "Produce",
        "Lime and cilantro",
        "As needed"
      ],
      [
        "Grains & pantry",
        "Brown rice",
        "3½ cups cooked"
      ],
      [
        "Grains & pantry",
        "Black beans",
        "3 × 15 oz cans"
      ],
      [
        "Grains & pantry",
        "Dry red lentils",
        "1½ cups"
      ],
      [
        "Grains & pantry",
        "TVP",
        "1 cup"
      ],
      [
        "Grains & pantry",
        "Fire-roasted diced tomatoes",
        "2 × 14.5 oz cans"
      ],
      [
        "Grains & pantry",
        "Crushed tomatoes",
        "1 × 28 oz can"
      ],
      [
        "Grains & pantry",
        "Vegetable broth",
        "4 cups"
      ],
      [
        "Grains & pantry",
        "Frozen corn",
        "1 cup"
      ],
      [
        "Grains & pantry",
        "Chipotle peppers in adobo",
        "2 peppers + 1 tbsp sauce"
      ],
      [
        "Grains & pantry",
        "Olive oil",
        "3 tbsp"
      ],
      [
        "Seasonings",
        "Dried oregano",
        "2 tbsp"
      ],
      [
        "Seasonings",
        "Chili powder",
        "2 tbsp"
      ],
      [
        "Seasonings",
        "Smoked paprika",
        "2 tsp"
      ],
      [
        "Seasonings",
        "Ground cumin",
        "2 tsp"
      ],
      [
        "Seasonings",
        "Cayenne",
        "½–1 tsp"
      ],
      [
        "Seasonings",
        "Salt and black pepper",
        "As needed"
      ]
    ]
  },
  {
    "id": "fitness-5",
    "meals": [
      {
        "foods": [
          [
            "Chocolate Peanut Butter Protein Smoothie",
            "1 serving",
            442,
            50,
            36.5,
            12.8
          ],
          [
            "Scrambled eggs",
            "3 eggs",
            216,
            19,
            1,
            14.4
          ],
          [
            "Wheat toast",
            "2 slices",
            160,
            8,
            28,
            2
          ]
        ],
        "recipe": {
          "ingredients": [
            "1 cup 1% milk",
            "1½ scoops chocolate whey protein",
            "1 tbsp natural peanut butter",
            "½ frozen banana",
            "1 tbsp unsweetened cocoa powder",
            "Ice and water as needed"
          ],
          "steps": [
            "Blend milk, whey, peanut butter, banana, cocoa and ice until smooth.",
            "Add water to reach desired consistency.",
            "Serve with three scrambled eggs and two slices of wheat toast."
          ],
          "servings": 1
        }
      },
      {
        "foods": [
          [
            "Chicken & Shrimp Paella",
            "1/7 batch",
            432.6,
            33.4,
            48.6,
            11.1
          ]
        ],
        "recipe": {
          "ingredients": [
            "1¼ lb boneless, skinless chicken thighs, cut into bite-size pieces",
            "14 oz peeled and deveined shrimp",
            "1¾ cups dry bomba, Calasparra or other short-grain rice",
            "4½ cups low-sodium chicken broth",
            "2 tbsp olive oil",
            "1 medium yellow onion, diced",
            "1 large red bell pepper, sliced",
            "4 garlic cloves, minced",
            "1 can diced tomatoes (14.5 oz), drained",
            "1¼ cups frozen peas",
            "1¼ tsp smoked paprika",
            "½ tsp sweet paprika",
            "Large pinch saffron threads",
            "Salt and black pepper",
            "1 lemon, cut into wedges",
            "Chopped parsley"
          ],
          "steps": [
            "Warm the broth; stir in saffron and keep warm.",
            "Heat 1 tbsp olive oil in a wide skillet. Season and brown chicken for 5–7 minutes; remove.",
            "Add remaining oil, onion and bell pepper; cook about 5 minutes. Add garlic and paprika for 30 seconds.",
            "Add tomatoes and cook until excess liquid reduces. Stir in rice for 1 minute.",
            "Pour in warm broth and return chicken. Stir once to distribute, then stop stirring.",
            "Simmer uncovered about 15 minutes. Arrange shrimp and peas over rice and cook another 7–10 minutes until cooked through.",
            "For a crisp bottom, raise heat for final 60–90 seconds, watching closely. Rest 5–10 minutes before dividing into 7 containers."
          ],
          "servings": 7
        }
      },
      {
        "foods": [
          [
            "Moroccan Style Lentil Stew",
            "1/7 batch",
            483.5,
            35.4,
            71.6,
            6.9
          ]
        ],
        "recipe": {
          "ingredients": [
            "2 cups dry brown or green lentils, rinsed",
            "2 cans chickpeas, drained and rinsed",
            "1 large onion, diced",
            "3 carrots, diced",
            "2 celery stalks, diced",
            "1 red bell pepper, diced",
            "4 garlic cloves, minced",
            "1 can crushed tomatoes (28 oz)",
            "6 cups low-sodium vegetable broth",
            "2 cups frozen shelled edamame",
            "2 tsp ground cumin",
            "2 tsp ground coriander",
            "1 tsp smoked paprika",
            "½ tsp cinnamon",
            "½ tsp turmeric",
            "1–2 tbsp harissa paste",
            "1 tbsp olive oil",
            "Juice of 1 lemon",
            "Fresh parsley or cilantro",
            "2⅓ cups nonfat Greek yogurt for serving"
          ],
          "steps": [
            "Heat olive oil in a large pot. Cook onion, carrots, celery and pepper 6–8 minutes. Add garlic.",
            "Stir in cumin, coriander, paprika, cinnamon, turmeric and harissa for 30 seconds.",
            "Add lentils, tomatoes and broth. Simmer 25–30 minutes.",
            "Add chickpeas and edamame; simmer another 8–10 minutes until lentils are tender.",
            "Finish with lemon and herbs. Portion into 7 containers and add Greek yogurt after reheating."
          ],
          "servings": 7
        }
      },
      {
        "foods": [
          [
            "Almonds",
            "10 almonds",
            71,
            2.6,
            2.6,
            6.1
          ],
          [
            "Whey protein",
            "1 scoop",
            120,
            24,
            3,
            1
          ],
          [
            "Almond milk (unsweetened)",
            "1 cup",
            30,
            1,
            1,
            2.5
          ]
        ]
      }
    ],
    "groceries": [
      [
        "Protein & dairy",
        "Eggs",
        "21 eggs"
      ],
      [
        "Protein & dairy",
        "1% milk",
        "7 cups"
      ],
      [
        "Protein & dairy",
        "Unsweetened almond milk",
        "7 cups"
      ],
      [
        "Produce",
        "Bananas",
        "3½"
      ],
      [
        "Grains & pantry",
        "Whole wheat bread",
        "14 slices"
      ],
      [
        "Grains & pantry",
        "Natural peanut butter",
        "7 tbsp"
      ],
      [
        "Grains & pantry",
        "Unsweetened cocoa",
        "7 tbsp"
      ],
      [
        "Grains & pantry",
        "Almonds",
        "70 almonds"
      ],
      [
        "Grains & pantry",
        "Whey protein",
        "17½ scoops"
      ],
      [
        "Protein & dairy",
        "Chicken thighs",
        "1¼ lb"
      ],
      [
        "Protein & dairy",
        "Shrimp",
        "14 oz"
      ],
      [
        "Protein & dairy",
        "Nonfat Greek yogurt",
        "2⅓ cups"
      ],
      [
        "Produce",
        "Yellow onions",
        "1 medium + 1 large"
      ],
      [
        "Produce",
        "Red bell peppers",
        "2"
      ],
      [
        "Produce",
        "Garlic",
        "8 cloves"
      ],
      [
        "Produce",
        "Carrots",
        "3"
      ],
      [
        "Produce",
        "Celery",
        "2 stalks"
      ],
      [
        "Produce",
        "Lemons",
        "2"
      ],
      [
        "Produce",
        "Parsley / cilantro",
        "As needed"
      ],
      [
        "Grains & pantry",
        "Short-grain rice",
        "1¾ cups dry"
      ],
      [
        "Grains & pantry",
        "Chicken broth",
        "4½ cups"
      ],
      [
        "Grains & pantry",
        "Vegetable broth",
        "6 cups"
      ],
      [
        "Grains & pantry",
        "Diced tomatoes",
        "1 × 14.5 oz can"
      ],
      [
        "Grains & pantry",
        "Crushed tomatoes",
        "1 × 28 oz can"
      ],
      [
        "Grains & pantry",
        "Frozen peas",
        "1¼ cups"
      ],
      [
        "Grains & pantry",
        "Dry lentils",
        "2 cups"
      ],
      [
        "Grains & pantry",
        "Chickpeas",
        "2 cans"
      ],
      [
        "Grains & pantry",
        "Shelled edamame",
        "2 cups"
      ],
      [
        "Grains & pantry",
        "Olive oil",
        "3 tbsp"
      ],
      [
        "Seasonings",
        "Smoked paprika",
        "2¼ tsp"
      ],
      [
        "Seasonings",
        "Sweet paprika",
        "½ tsp"
      ],
      [
        "Seasonings",
        "Saffron",
        "Large pinch"
      ],
      [
        "Seasonings",
        "Cumin",
        "2 tsp"
      ],
      [
        "Seasonings",
        "Coriander",
        "2 tsp"
      ],
      [
        "Seasonings",
        "Cinnamon",
        "½ tsp"
      ],
      [
        "Seasonings",
        "Turmeric",
        "½ tsp"
      ],
      [
        "Seasonings",
        "Harissa paste",
        "1–2 tbsp"
      ],
      [
        "Seasonings",
        "Salt and black pepper",
        "As needed"
      ]
    ]
  },
  {
    "id": "fitness-6",
    "meals": [
      {
        "foods": [
          [
            "Chocolate Peanut Butter Protein Smoothie",
            "1 serving",
            442,
            50,
            36.5,
            12.8
          ],
          [
            "Scrambled eggs",
            "3 eggs",
            216,
            19,
            1,
            14.4
          ],
          [
            "Wheat toast",
            "2 slices",
            160,
            8,
            28,
            2
          ]
        ],
        "recipe": {
          "ingredients": [
            "1 cup 1% milk",
            "1½ scoops chocolate whey protein",
            "1 tbsp natural peanut butter",
            "½ frozen banana",
            "1 tbsp unsweetened cocoa powder",
            "Ice and water as needed"
          ],
          "steps": [
            "Blend milk, whey, peanut butter, banana, cocoa and ice until smooth.",
            "Add water to reach desired consistency.",
            "Serve with three scrambled eggs and two slices of wheat toast."
          ],
          "servings": 1
        }
      },
      {
        "foods": [
          [
            "Mediterranean Lentil & Chickpea Stew",
            "1/7 batch",
            484.6,
            35.7,
            71.9,
            7.2
          ]
        ],
        "recipe": {
          "ingredients": [
            "2 cups dry green or brown lentils, rinsed",
            "2 cans chickpeas, drained and rinsed",
            "1 large onion, diced",
            "2 zucchini, diced",
            "1 red bell pepper, diced",
            "4 garlic cloves, minced",
            "1 can crushed tomatoes (28 oz)",
            "6 cups low-sodium vegetable broth",
            "10 oz baby spinach",
            "2 cups frozen shelled edamame",
            "1 tbsp olive oil",
            "2 tsp dried oregano",
            "1½ tsp ground cumin",
            "1 tsp smoked paprika",
            "Juice and zest of 2 lemons",
            "Fresh parsley",
            "Salt and black pepper",
            "2 cups nonfat Greek yogurt"
          ],
          "steps": [
            "Heat oil in a large pot. Cook onion, zucchini and bell pepper 6–8 minutes. Add garlic.",
            "Add oregano, cumin and paprika and stir 30 seconds.",
            "Add lentils, tomatoes and broth. Simmer 25–30 minutes.",
            "Add chickpeas and edamame and simmer 8–10 minutes more. Fold in spinach until wilted.",
            "Finish with lemon zest, lemon juice and parsley. Portion into 7 containers; add yogurt after reheating."
          ],
          "servings": 7
        }
      },
      {
        "foods": [
          [
            "Tuscan White Bean & Kale Stew",
            "1/7 batch",
            464.7,
            29.9,
            72.2,
            7.2
          ]
        ],
        "recipe": {
          "ingredients": [
            "4 cans cannellini beans, drained and rinsed",
            "1 cup dry green lentils, rinsed",
            "2 cups frozen shelled edamame",
            "1 large onion, diced",
            "3 carrots, diced",
            "3 celery stalks, diced",
            "5 garlic cloves, minced",
            "1 can crushed tomatoes (28 oz)",
            "6 cups low-sodium vegetable broth",
            "1 large bunch kale, stems removed and chopped",
            "1 tbsp olive oil",
            "2 tsp dried rosemary",
            "1 tsp dried thyme",
            "1 tsp red pepper flakes",
            "Juice of 1 lemon",
            "7 tbsp grated Parmesan",
            "Salt and black pepper"
          ],
          "steps": [
            "Heat olive oil in a large pot. Cook onion, carrots and celery 7–8 minutes. Add garlic, rosemary, thyme and red pepper flakes.",
            "Add lentils, tomatoes and broth; simmer about 20 minutes.",
            "Add cannellini beans and edamame; simmer 10 minutes.",
            "Stir in kale and cook until tender. Finish with lemon, salt and pepper.",
            "Portion into 7 containers and top each serving with 1 tbsp Parmesan after reheating."
          ],
          "servings": 7
        }
      },
      {
        "foods": [
          [
            "Almonds",
            "10 almonds",
            71,
            2.6,
            2.6,
            6.1
          ],
          [
            "Whey protein",
            "1 scoop",
            120,
            24,
            3,
            1
          ],
          [
            "Almond milk (unsweetened)",
            "1 cup",
            30,
            1,
            1,
            2.5
          ]
        ]
      }
    ],
    "groceries": [
      [
        "Protein & dairy",
        "Eggs",
        "21 eggs"
      ],
      [
        "Protein & dairy",
        "1% milk",
        "7 cups"
      ],
      [
        "Protein & dairy",
        "Unsweetened almond milk",
        "7 cups"
      ],
      [
        "Produce",
        "Bananas",
        "3½"
      ],
      [
        "Grains & pantry",
        "Whole wheat bread",
        "14 slices"
      ],
      [
        "Grains & pantry",
        "Natural peanut butter",
        "7 tbsp"
      ],
      [
        "Grains & pantry",
        "Unsweetened cocoa",
        "7 tbsp"
      ],
      [
        "Grains & pantry",
        "Almonds",
        "70 almonds"
      ],
      [
        "Grains & pantry",
        "Whey protein",
        "17½ scoops"
      ],
      [
        "Protein & dairy",
        "Nonfat Greek yogurt",
        "2 cups"
      ],
      [
        "Protein & dairy",
        "Parmesan",
        "7 tbsp"
      ],
      [
        "Produce",
        "Onions",
        "2 large"
      ],
      [
        "Produce",
        "Zucchini",
        "2"
      ],
      [
        "Produce",
        "Red bell pepper",
        "1"
      ],
      [
        "Produce",
        "Garlic",
        "9 cloves"
      ],
      [
        "Produce",
        "Baby spinach",
        "10 oz"
      ],
      [
        "Produce",
        "Lemons",
        "3"
      ],
      [
        "Produce",
        "Carrots",
        "3"
      ],
      [
        "Produce",
        "Celery",
        "3 stalks"
      ],
      [
        "Produce",
        "Kale",
        "1 large bunch"
      ],
      [
        "Produce",
        "Parsley",
        "As needed"
      ],
      [
        "Grains & pantry",
        "Dry green lentils",
        "3 cups"
      ],
      [
        "Grains & pantry",
        "Chickpeas",
        "2 cans"
      ],
      [
        "Grains & pantry",
        "Cannellini beans",
        "4 cans"
      ],
      [
        "Grains & pantry",
        "Crushed tomatoes",
        "2 × 28 oz cans"
      ],
      [
        "Grains & pantry",
        "Vegetable broth",
        "12 cups"
      ],
      [
        "Grains & pantry",
        "Shelled edamame",
        "4 cups"
      ],
      [
        "Grains & pantry",
        "Olive oil",
        "2 tbsp"
      ],
      [
        "Seasonings",
        "Dried oregano",
        "2 tsp"
      ],
      [
        "Seasonings",
        "Cumin",
        "1½ tsp"
      ],
      [
        "Seasonings",
        "Smoked paprika",
        "1 tsp"
      ],
      [
        "Seasonings",
        "Dried rosemary",
        "2 tsp"
      ],
      [
        "Seasonings",
        "Dried thyme",
        "1 tsp"
      ],
      [
        "Seasonings",
        "Red pepper flakes",
        "1 tsp"
      ],
      [
        "Seasonings",
        "Salt and black pepper",
        "As needed"
      ]
    ]
  }
];
// The Full phase uses the former Block A meals; Phase 1 uses the former Shred meals.
export const dietPhases=originalFitnessPhases.map(phase=>{
 const plan=mealPlans.find(p=>p.id===phase.id);
 if(!plan)throw new Error('Missing meal plan for '+phase.id);
 return {...plan,name:phase.title,start:phase.start,end:phase.end};
});
export const totals=(foods:Food[])=>[2,3,4,5].map(i=>Math.round(foods.reduce((sum,row)=>sum+Number(row[i]),0)*10)/10);
