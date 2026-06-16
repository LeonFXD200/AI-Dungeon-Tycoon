(function () {
  "use strict";

  const Data = window.DSTData;

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function makeId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function createHero(state) {
    const className = pick(Object.keys(Data.heroClasses));
    const classInfo = Data.heroClasses[className];
    const personality = pick(Object.keys(Data.personalities));
    const level = randomInt(1, Math.max(2, Math.min(9, Math.floor(state.day / 2) + 2)));
    const goldRange = classInfo.gold;
    const gold = randomInt(goldRange[0], goldRange[1]) + level * randomInt(4, 9);
    const name = `${pick(Data.heroNames)} ${heroEpithet(className, personality)}`;
    return {
      id: makeId("hero"),
      name,
      className,
      level,
      gold,
      personality,
      riskTolerance: clamp(classInfo.risk + (Data.personalities[personality].curseTolerance - 0.2) * 0.45 + Math.random() * 0.18 - 0.09, 0.05, 0.85),
      loyalty: 0,
      visits: 0,
      memory: [],
      survivalHistory: [],
      bought: [],
      quest: null,
      quote: ""
    };
  }

  function heroEpithet(className, personality) {
    const table = {
      Warrior: ["Ironhand", "Shieldscar", "the Bold"],
      Rogue: ["Quickstep", "Lockwise", "the Quiet"],
      Mage: ["Ashspark", "Moonquill", "the Slightly Singed"],
      Cleric: ["Brightbell", "Dawnmend", "the Kind"],
      "Beginner Adventurer": ["of First Boots", "Map-Holder", "the New"]
    };
    if (personality === "Bargain Hunter") return "Coinpinch";
    if (personality === "Desperate") return "Lastchance";
    return pick(table[className] || ["the Brave"]);
  }

  function assignQuest(hero, state) {
    const maxDifficulty = Math.max(2, hero.level + 2 + Math.floor(state.day / 5));
    const possible = Data.quests.filter((quest) => quest.difficulty <= maxDifficulty);
    hero.quest = pick(possible.length ? possible : Data.quests);
    hero.quote = makeDialogue(hero);
    hero.bought = [];
    return hero;
  }

  function makeDialogue(hero) {
    const memory = hero.memory.length ? ` Last time: ${hero.memory[hero.memory.length - 1]}` : "";
    const hazards = hero.quest.hazards.slice(0, 2).join(" and ");
    return `"${Data.personalities[hero.personality].quote} I am heading into the ${hero.quest.name}. Heard there is ${hazards}.${memory}"`;
  }

  function getReturningHero(state) {
    const living = state.heroes.filter((hero) => hero.survivalHistory[hero.survivalHistory.length - 1] !== "missing");
    if (!living.length || Math.random() > 0.38) return null;
    const hero = pick(living);
    hero.level += Math.random() < 0.45 ? 1 : 0;
    hero.gold += randomInt(14, 54) + hero.loyalty;
    hero.visits += 1;
    return hero;
  }

  function nextHero(state) {
    const returning = getReturningHero(state);
    const hero = returning || createHero(state);
    assignQuest(hero, state);
    if (!returning) state.heroes.push(hero);
    return hero;
  }

  function generateQueue(state) {
    const count = randomInt(3, Math.min(8, 4 + Math.floor(state.reputation / 8) + state.efficiency));
    return Array.from({ length: count }, () => nextHero(state));
  }

  function scoreItem(hero, item) {
    let score = 0;
    const classNeeds = Data.heroClasses[hero.className].needs;
    const questTags = hero.quest ? hero.quest.recommendedTags : [];
    item.tags.forEach((tag) => {
      if (classNeeds.includes(tag)) score += 3;
      if (questTags.includes(tag)) score += 4;
    });
    if (item.preferredBy.includes(hero.className)) score += 2;
    if (item.category === "Cursed") {
      score += hero.riskTolerance * 5 - item.risk * 8;
      if (Data.personalities[hero.personality].curseTolerance < item.risk) score -= 5;
    }
    if (item.tags.includes("safe") && hero.personality === "Careful") score += 2;
    if (item.tags.includes("weapon") && hero.personality === "Reckless") score += 2;
    return score;
  }

  function bestAffordableItem(hero, state) {
    return Data.items
      .filter((item) => state.inventory[item.id].qty > 0 && state.prices[item.id] <= hero.gold)
      .map((item) => ({ item, score: scoreItem(hero, item) }))
      .sort((a, b) => b.score - a.score)[0] || null;
  }

  window.DSTHeroes = {
    generateQueue,
    scoreItem,
    bestAffordableItem,
    randomInt,
    pick,
    clamp
  };
})();
