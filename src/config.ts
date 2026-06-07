export type FactCategory =
  | "funny"
  | "horror"
  | "science"
  | "weird"
  | "history"
  | "animals"
  | "space"
  | "food"
  | "gaming";

export const categoryLabels: Record<FactCategory, string> = {
  funny:   "😂 Funny",
  horror:  "😱 Horror",
  science: "🔬 Science",
  weird:   "🤯 Weird",
  history: "📜 History",
  animals: "🐾 Animals",
  space:   "🚀 Space",
  food:    "🍕 Food",
  gaming:  "🎮 Gaming",
};

const factsByCategory: Record<FactCategory, string[]> = {
  funny: [
    "A group of flamingos is called a flamboyance.",
    "Cows have best friends and get stressed when separated.",
    "Otters hold hands while sleeping so they don't drift apart.",
    "Wombats produce cube-shaped poop.",
    "Sloths can hold their breath longer than dolphins.",
  ],
  horror: [
    "The human body hosts around 37 trillion cells — and about the same number of bacteria.",
    "There are more possible iterations of a game of chess than atoms in the observable universe.",
    "A single teaspoon of a neutron star would weigh about 10 million tons.",
    "The average person walks past 36 murderers in their lifetime.",
    "Cleopatra lived closer in time to the Moon landing than to the construction of the Great Pyramid.",
  ],
  science: [
    "Honey never spoils — edible honey has been found in 3,000-year-old Egyptian tombs.",
    "A day on Venus is longer than a year on Venus.",
    "Hot water can freeze faster than cold water under certain conditions (the Mpemba effect).",
    "Bananas are slightly radioactive due to their potassium content.",
    "The human eye can detect a single photon of light in complete darkness.",
  ],
  weird: [
    "In Switzerland, it is illegal to own just one guinea pig — they get lonely.",
    "A shrimp's heart is located in its head.",
    "Butterflies taste with their feet.",
    "The inventor of the Pringles can is buried in one.",
    "There is a species of jellyfish that is considered biologically immortal.",
  ],
  history: [
    "Napoleon was once attacked by a horde of rabbits.",
    "Oxford University is older than the Aztec Empire.",
    "Vikings used to give kittens to new brides as essential household gifts.",
    "Ancient Egyptians used moldy bread as an antibiotic.",
    "The Great Wall of China was built over many centuries by multiple dynasties.",
  ],
  animals: [
    "Octopuses have three hearts and blue blood.",
    "A group of crows is called a murder.",
    "Elephants are the only animals that can't jump.",
    "Polar bears have black skin under their white fur.",
    "Mantis shrimp can see 16 types of color receptors compared to humans' 3.",
  ],
  space: [
    "One million Earths could fit inside the Sun.",
    "Neutron stars can spin at 600 rotations per second.",
    "The footprints on the Moon will last for 100 million years.",
    "There is a giant cloud of alcohol in space (Sagittarius B2).",
    "A year on Mercury is just 88 Earth days.",
  ],
  food: [
    "Strawberries are not technically berries, but bananas are.",
    "Honey is the only food that never expires.",
    "Apples, pears, and plums are members of the rose family.",
    "Cashews grow on the outside of a fruit called a cashew apple.",
    "The world's most expensive coffee is made from beans eaten by civets.",
  ],
  gaming: [
    "The first video game ever made was 'Tennis for Two' in 1958.",
    "Pac-Man was originally called Puck-Man in Japan.",
    "The PlayStation 2 is the best-selling video game console of all time.",
    "Nintendo was founded in 1889 as a playing card company.",
    "The original Doom (1993) was installed on more PCs than Windows 95 in its first year.",
  ],
};

const factCategories: FactCategory[] = [
  "funny", "horror", "science", "weird", "history",
  "animals", "space", "food", "gaming",
];

export function getRandomCategory(): FactCategory {
  return factCategories[Math.floor(Math.random() * factCategories.length)];
}

export function getRandomFact(category: FactCategory): string {
  const facts = factsByCategory[category];
  return facts[Math.floor(Math.random() * facts.length)];
}

export interface GuildConfig {
  guildId: string;
  pingRoleId: string | null;
  factCategory: FactCategory | "random";
  timerMinutes: number | null;
  pingChannelId: string | null;
  staffChannelId: string | null;
  nextPingAt: number | null; // Unix timestamp ms
}

const configs = new Map<string, GuildConfig>();

export function getConfig(guildId: string): GuildConfig {
  if (!configs.has(guildId)) {
    configs.set(guildId, {
      guildId,
      pingRoleId: null,
      factCategory: "random",
      timerMinutes: null,
      pingChannelId: null,
      staffChannelId: null,
      nextPingAt: null,
    });
  }
  return configs.get(guildId)!;
}

export function updateConfig(
  guildId: string,
  update: Partial<Omit<GuildConfig, "guildId">>
): GuildConfig {
  const current = getConfig(guildId);
  const updated = { ...current, ...update };
  configs.set(guildId, updated);
  return updated;
}
