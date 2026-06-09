export type MealType = "cafe" | "almoco" | "jantar" | "lanche";

export type Meal = {
  nome: string;
  calorias: number;
  proteina: number;
  carbo: number;
  gordura: number;
  ingredientes: { item: string; qtd: string }[];
  preparo: string;
};

export const mealTypeLabels: Record<MealType, string> = {
  cafe: "Café da manhã",
  almoco: "Almoço",
  jantar: "Jantar",
  lanche: "Lanche",
};

export const mealDB: Record<MealType, Meal[]> = {
  cafe: [
    {
      nome: "Omelete de Claras com Aveia",
      calorias: 312,
      proteina: 28,
      carbo: 24,
      gordura: 9,
      ingredientes: [
        { item: "Claras de ovo", qtd: "4 unidades" },
        { item: "Aveia em flocos", qtd: "40g" },
        { item: "Banana", qtd: "½ unidade" },
        { item: "Canela", qtd: "1 colher de chá" },
      ],
      preparo:
        "Bata as claras com canela e sal. Cozinhe em frigideira antiaderente por 3 min de cada lado. Sirva com aveia e banana fatiada.",
    },
    {
      nome: "Iogurte Grego com Granola",
      calorias: 285,
      proteina: 20,
      carbo: 32,
      gordura: 7,
      ingredientes: [
        { item: "Iogurte grego integral", qtd: "170g" },
        { item: "Granola sem açúcar", qtd: "30g" },
        { item: "Morango", qtd: "5 unidades" },
        { item: "Mel", qtd: "1 colher de chá" },
      ],
      preparo:
        "Coloque o iogurte em tigela. Adicione granola por cima. Corte os morangos e distribua. Finalize com mel.",
    },
  ],
  almoco: [
    {
      nome: "Frango Grelhado com Brócolis e Arroz",
      calorias: 487,
      proteina: 42,
      carbo: 38,
      gordura: 8,
      ingredientes: [
        { item: "Peito de frango", qtd: "150g" },
        { item: "Arroz cozido", qtd: "120g" },
        { item: "Brócolis no vapor", qtd: "100g" },
        { item: "Azeite de oliva", qtd: "1 colher de sopa" },
      ],
      preparo:
        "Tempere o frango com sal, pimenta e alho. Grelhe 6-7 min por lado. Cozinhe o brócolis no vapor por 5 min. Sirva com arroz e azeite.",
    },
    {
      nome: "Tilápia Assada com Batata Doce",
      calorias: 445,
      proteina: 38,
      carbo: 42,
      gordura: 6,
      ingredientes: [
        { item: "Filé de tilápia", qtd: "180g" },
        { item: "Batata doce", qtd: "150g" },
        { item: "Azeite", qtd: "1 col. sopa" },
        { item: "Alecrim", qtd: "a gosto" },
      ],
      preparo:
        "Asse a batata doce em cubos por 25 min a 200°C. Tempere o filé com sal e limão. Asse por 15 min.",
    },
  ],
  jantar: [
    {
      nome: "Salmão com Legumes no Vapor",
      calorias: 445,
      proteina: 35,
      carbo: 18,
      gordura: 22,
      ingredientes: [
        { item: "Salmão", qtd: "150g" },
        { item: "Abobrinha", qtd: "100g" },
        { item: "Cenoura", qtd: "80g" },
        { item: "Limão", qtd: "½ unidade" },
      ],
      preparo:
        "Tempere o salmão com sal e limão. Grelhe 4 min por lado. Cozinhe legumes no vapor por 8 min.",
    },
    {
      nome: "Carne Moída com Quinoa",
      calorias: 410,
      proteina: 38,
      carbo: 28,
      gordura: 14,
      ingredientes: [
        { item: "Carne moída patinho", qtd: "150g" },
        { item: "Quinoa cozida", qtd: "80g" },
        { item: "Tomate", qtd: "1 unidade" },
        { item: "Cebola", qtd: "½ unidade" },
      ],
      preparo:
        "Refogue cebola e tomate. Adicione a carne e cozinhe até dourar. Sirva com quinoa temperada.",
    },
  ],
  lanche: [
    {
      nome: "Shake de Proteína com Banana",
      calorias: 210,
      proteina: 22,
      carbo: 26,
      gordura: 3,
      ingredientes: [
        { item: "Whey protein", qtd: "1 scoop (30g)" },
        { item: "Banana", qtd: "1 unidade" },
        { item: "Leite desnatado", qtd: "200ml" },
        { item: "Gelo", qtd: "4 cubos" },
      ],
      preparo: "Bata todos os ingredientes no liquidificador por 30 segundos. Sirva imediatamente.",
    },
    {
      nome: "Torrada Integral com Pasta de Amendoim",
      calorias: 245,
      proteina: 10,
      carbo: 28,
      gordura: 11,
      ingredientes: [
        { item: "Pão integral", qtd: "2 fatias" },
        { item: "Pasta de amendoim", qtd: "2 col. sopa" },
        { item: "Banana", qtd: "½ unidade" },
        { item: "Mel", qtd: "½ col. chá" },
      ],
      preparo: "Torre o pão. Passe a pasta de amendoim. Fatie a banana e distribua. Finalize com mel.",
    },
  ],
};
