(function () {
  "use strict";

  const categories = ["Potions", "Weapons", "Armor", "Scrolls", "Cursed"];

  const items = [
    {
      id: "minor_healing",
      name: "Minor Healing Potion",
      icon: "🧪",
      category: "Potions",
      basePrice: 12,
      cost: 7,
      rarity: "Common",
      risk: 0,
      tags: ["healing", "safe", "wounds"],
      preferredBy: ["Warrior", "Cleric", "Beginner Adventurer"],
      blurb: "Reliable red fizz. Boring saves lives."
    },
    {
      id: "mana_vial",
      name: "Blue Mana Vial",
      icon: "💧",
      category: "Potions",
      basePrice: 14,
      cost: 8,
      rarity: "Common",
      risk: 0,
      tags: ["mana", "magic", "safe"],
      preferredBy: ["Mage", "Cleric"],
      blurb: "Keeps spellcasters from waving empty fingers."
    },
    {
      id: "antidote_kit",
      name: "Antidote Kit",
      icon: "🌿",
      category: "Potions",
      basePrice: 18,
      cost: 11,
      rarity: "Common",
      risk: 0,
      tags: ["poison", "healing", "safe"],
      preferredBy: ["Rogue", "Beginner Adventurer", "Cleric"],
      blurb: "Useful anywhere that has fangs, spores, or bad soup."
    },
    {
      id: "stamina_draught",
      name: "Stamina Draught",
      icon: "🍶",
      category: "Potions",
      basePrice: 16,
      cost: 10,
      rarity: "Common",
      risk: 0.05,
      tags: ["stamina", "speed", "safe"],
      preferredBy: ["Warrior", "Rogue"],
      blurb: "Lets tired legs lie to their owner."
    },
    {
      id: "invisibility_sip",
      name: "Sip of Invisibility",
      icon: "🫙",
      category: "Potions",
      basePrice: 28,
      cost: 18,
      rarity: "Uncommon",
      risk: 0.08,
      tags: ["stealth", "escape", "magic"],
      preferredBy: ["Rogue", "Mage"],
      blurb: "Works long enough for one very quiet mistake."
    },
    {
      id: "shortsword",
      name: "Goblin-Slayer Shortsword",
      icon: "🗡️",
      category: "Weapons",
      basePrice: 26,
      cost: 17,
      rarity: "Common",
      risk: 0,
      tags: ["weapon", "blade", "goblin"],
      preferredBy: ["Warrior", "Rogue", "Beginner Adventurer"],
      blurb: "Short, sharp, and legally named by marketing."
    },
    {
      id: "oak_staff",
      name: "Runed Oak Staff",
      icon: "🪄",
      category: "Weapons",
      basePrice: 32,
      cost: 21,
      rarity: "Uncommon",
      risk: 0.03,
      tags: ["weapon", "magic", "mana"],
      preferredBy: ["Mage", "Cleric"],
      blurb: "For hitting problems with wood or weather."
    },
    {
      id: "hunter_bow",
      name: "Quiet Hunter Bow",
      icon: "🏹",
      category: "Weapons",
      basePrice: 30,
      cost: 20,
      rarity: "Common",
      risk: 0,
      tags: ["weapon", "ranged", "stealth"],
      preferredBy: ["Rogue", "Beginner Adventurer"],
      blurb: "Silent until the invoice arrives."
    },
    {
      id: "silver_mace",
      name: "Temple Silver Mace",
      icon: "⚒️",
      category: "Weapons",
      basePrice: 40,
      cost: 27,
      rarity: "Uncommon",
      risk: 0,
      tags: ["weapon", "undead", "holy"],
      preferredBy: ["Cleric", "Warrior"],
      blurb: "A devotional object with excellent denting power."
    },
    {
      id: "spark_dagger",
      name: "Spark Dagger",
      icon: "⚡",
      category: "Weapons",
      basePrice: 44,
      cost: 30,
      rarity: "Rare",
      risk: 0.1,
      tags: ["weapon", "blade", "lightning", "trap"],
      preferredBy: ["Rogue", "Mage"],
      blurb: "Opens locks, arguments, and sometimes shirts."
    },
    {
      id: "leather_armor",
      name: "Patched Leather Armor",
      icon: "🥾",
      category: "Armor",
      basePrice: 22,
      cost: 14,
      rarity: "Common",
      risk: 0,
      tags: ["armor", "defense", "stealth"],
      preferredBy: ["Rogue", "Beginner Adventurer"],
      blurb: "Secondhand bite marks included."
    },
    {
      id: "chainmail",
      name: "Honest Chainmail",
      icon: "🛡️",
      category: "Armor",
      basePrice: 38,
      cost: 25,
      rarity: "Uncommon",
      risk: 0,
      tags: ["armor", "defense", "wounds"],
      preferredBy: ["Warrior", "Cleric"],
      blurb: "Heavy enough to feel like a life choice."
    },
    {
      id: "warded_robes",
      name: "Warded Robes",
      icon: "🥼",
      category: "Armor",
      basePrice: 36,
      cost: 24,
      rarity: "Uncommon",
      risk: 0.02,
      tags: ["armor", "magic", "curse"],
      preferredBy: ["Mage", "Cleric"],
      blurb: "Stops hexes, sparks, and most sauce."
    },
    {
      id: "enchanted_boots",
      name: "Enchanted Boots",
      icon: "👢",
      category: "Armor",
      basePrice: 42,
      cost: 28,
      rarity: "Rare",
      risk: 0.07,
      tags: ["speed", "escape", "trap"],
      preferredBy: ["Rogue", "Warrior"],
      blurb: "Quick feet. Questionable brakes."
    },
    {
      id: "barrier_scroll",
      name: "Scroll of Barrier",
      icon: "📜",
      category: "Scrolls",
      basePrice: 24,
      cost: 15,
      rarity: "Common",
      risk: 0.03,
      tags: ["magic", "defense", "safe"],
      preferredBy: ["Mage", "Cleric", "Beginner Adventurer"],
      blurb: "Instant wall. May not respect doorways."
    },
    {
      id: "fireball_scroll",
      name: "Scroll of Fireball",
      icon: "🔥",
      category: "Scrolls",
      basePrice: 34,
      cost: 22,
      rarity: "Uncommon",
      risk: 0.16,
      tags: ["magic", "fire", "weapon"],
      preferredBy: ["Mage", "Warrior"],
      blurb: "The classic answer to crowds and poor planning."
    },
    {
      id: "identify_scroll",
      name: "Scroll of Identify",
      icon: "🔍",
      category: "Scrolls",
      basePrice: 20,
      cost: 12,
      rarity: "Common",
      risk: 0,
      tags: ["magic", "curse", "knowledge", "safe"],
      preferredBy: ["Mage", "Rogue", "Cleric"],
      blurb: "Tells heroes what not to lick."
    },
    {
      id: "emergency_door",
      name: "Scroll of Emergency Door",
      icon: "🚪",
      category: "Scrolls",
      basePrice: 46,
      cost: 32,
      rarity: "Rare",
      risk: 0.08,
      tags: ["magic", "escape", "trap"],
      preferredBy: ["Mage", "Beginner Adventurer", "Rogue"],
      blurb: "Creates an exit. Destination sold separately."
    },
    {
      id: "resurrection_coupon",
      name: "Resurrection Coupon",
      icon: "✝️",
      category: "Scrolls",
      basePrice: 72,
      cost: 52,
      rarity: "Rare",
      risk: 0.04,
      tags: ["holy", "healing", "death", "safe"],
      preferredBy: ["Cleric", "Warrior", "Beginner Adventurer"],
      blurb: "Fine print: body mostly required."
    },
    {
      id: "almost_cloak",
      name: "Cloak of Almost-Invisibility",
      icon: "🧥",
      category: "Cursed",
      basePrice: 48,
      cost: 19,
      rarity: "Rare",
      risk: 0.34,
      tags: ["stealth", "curse", "escape"],
      preferredBy: ["Rogue", "Mage"],
      blurb: "Invisible except boots, teeth, and tax records."
    },
    {
      id: "loud_boots",
      name: "Boots of Loud Speed",
      icon: "👟",
      category: "Cursed",
      basePrice: 38,
      cost: 16,
      rarity: "Uncommon",
      risk: 0.28,
      tags: ["speed", "curse", "trap"],
      preferredBy: ["Warrior", "Rogue"],
      blurb: "Fast enough to arrive before the noise stops."
    },
    {
      id: "debt_amulet",
      name: "Amulet of Debt",
      icon: "📿",
      category: "Cursed",
      basePrice: 54,
      cost: 20,
      rarity: "Rare",
      risk: 0.42,
      tags: ["curse", "luck", "treasure"],
      preferredBy: ["Beginner Adventurer", "Rogue"],
      blurb: "Makes treasure easier to find and harder to keep."
    },
    {
      id: "overconfidence_blade",
      name: "Blade of Heroic Overconfidence",
      icon: "🩸",
      category: "Cursed",
      basePrice: 62,
      cost: 25,
      rarity: "Rare",
      risk: 0.5,
      tags: ["weapon", "blade", "curse"],
      preferredBy: ["Warrior", "Beginner Adventurer"],
      blurb: "Sharpens courage past the recommended limit."
    },
    {
      id: "truth_lantern",
      name: "Lantern of Unwanted Truths",
      icon: "🏮",
      category: "Cursed",
      basePrice: 45,
      cost: 18,
      rarity: "Rare",
      risk: 0.3,
      tags: ["light", "curse", "knowledge"],
      preferredBy: ["Cleric", "Mage"],
      blurb: "Illuminates secrets, lies, and awkward pauses."
    },
    {
      id: "torch_bundle",
      name: "Torch Bundle",
      icon: "🕯️",
      category: "Potions",
      basePrice: 10,
      cost: 5,
      rarity: "Common",
      risk: 0,
      tags: ["light", "safe", "utility"],
      preferredBy: ["Beginner Adventurer", "Rogue", "Warrior"],
      blurb: "Pairs well with darkness and fear."
    },
    {
      id: "lockpick_roll",
      name: "Lockpick Roll",
      icon: "🗝️",
      category: "Weapons",
      basePrice: 18,
      cost: 10,
      rarity: "Common",
      risk: 0.02,
      tags: ["trap", "stealth", "utility"],
      preferredBy: ["Rogue", "Beginner Adventurer"],
      blurb: "For doors with trust issues."
    }
  ];

  const heroClasses = {
    Warrior: {
      icon: "⚔️",
      needs: ["weapon", "armor", "healing"],
      gold: [38, 92],
      risk: 0.5
    },
    Rogue: {
      icon: "🗡️",
      needs: ["stealth", "trap", "poison"],
      gold: [32, 84],
      risk: 0.46
    },
    Mage: {
      icon: "🪄",
      needs: ["magic", "mana", "escape"],
      gold: [35, 90],
      risk: 0.42
    },
    Cleric: {
      icon: "✝️",
      needs: ["holy", "healing", "undead"],
      gold: [30, 82],
      risk: 0.34
    },
    "Beginner Adventurer": {
      icon: "🎒",
      needs: ["safe", "healing", "light"],
      gold: [18, 56],
      risk: 0.28
    }
  };

  const personalities = {
    Careful: {
      patience: 0.8,
      priceTolerance: 1.25,
      curseTolerance: 0.08,
      quote: "I would like to return with all original parts.",
      adviceBias: 1.3
    },
    Reckless: {
      patience: 0.35,
      priceTolerance: 1.55,
      curseTolerance: 0.52,
      quote: "Sell me the thing that makes legends nervous.",
      adviceBias: 0.75
    },
    "Bargain Hunter": {
      patience: 0.6,
      priceTolerance: 1.08,
      curseTolerance: 0.2,
      quote: "I saw a cheaper deathtrap across the street.",
      adviceBias: 0.95
    },
    "Loyal Regular": {
      patience: 0.75,
      priceTolerance: 1.38,
      curseTolerance: 0.18,
      quote: "You kept me alive once. I remember.",
      adviceBias: 1.2
    },
    Desperate: {
      patience: 0.45,
      priceTolerance: 1.18,
      curseTolerance: 0.45,
      quote: "I cannot afford perfect. I can afford possible.",
      adviceBias: 0.8
    }
  };

  const quests = [
    {
      id: "spider_crypt",
      name: "Spider Crypt",
      hazards: ["poison", "web traps", "darkness"],
      difficulty: 2,
      recommendedTags: ["poison", "light", "blade", "healing"],
      reward: [30, 110]
    },
    {
      id: "goblin_market",
      name: "Goblin Market Ruins",
      hazards: ["goblins", "ambushes", "locks"],
      difficulty: 2,
      recommendedTags: ["goblin", "weapon", "trap", "stealth"],
      reward: [28, 100]
    },
    {
      id: "glass_mines",
      name: "Glass Mines",
      hazards: ["wounds", "cave-ins", "darkness"],
      difficulty: 3,
      recommendedTags: ["armor", "healing", "light", "escape"],
      reward: [44, 140]
    },
    {
      id: "mire_of_whispers",
      name: "Mire of Whispers",
      hazards: ["curse", "poison", "lost paths"],
      difficulty: 3,
      recommendedTags: ["poison", "curse", "knowledge", "holy"],
      reward: [50, 155]
    },
    {
      id: "bone_chapel",
      name: "Bone Chapel",
      hazards: ["undead", "fear", "hexes"],
      difficulty: 4,
      recommendedTags: ["undead", "holy", "magic", "defense"],
      reward: [66, 190]
    },
    {
      id: "ember_vault",
      name: "Ember Vault",
      hazards: ["fire", "traps", "boss"],
      difficulty: 4,
      recommendedTags: ["defense", "escape", "magic", "trap"],
      reward: [70, 220]
    }
  ];

  const heroNames = [
    "Mira", "Borin", "Elowen", "Kest", "Nia", "Rook", "Tamsin", "Garric",
    "Sable", "Orin", "Pella", "Varr", "Juniper", "Cass", "Thorne", "Lysa"
  ];

  const rumors = [
    "The dungeon stairs moved three rooms to the left.",
    "A chest in the Spider Crypt has started bargaining back.",
    "The Mage College is buying proof of surviving bad advice.",
    "Goblin scouts are afraid of anything silver this week.",
    "A shrine in the Bone Chapel rewards honest merchants.",
    "Someone heard singing behind the locked door in the Glass Mines."
  ];

  window.DSTData = {
    categories,
    items,
    itemsById: Object.fromEntries(items.map((item) => [item.id, item])),
    heroClasses,
    personalities,
    quests,
    heroNames,
    rumors
  };
})();
