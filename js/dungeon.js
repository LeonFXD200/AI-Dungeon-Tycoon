(function () {
  "use strict";

  const Data = window.DSTData;
  const Heroes = window.DSTHeroes;

  function randRange(range) {
    return Heroes.randomInt(range[0], range[1]);
  }

  function simulate(hero, state) {
    const boughtItems = hero.bought.map((id) => Data.itemsById[id]).filter(Boolean);
    const matchedTags = new Set();
    let gearScore = 0;
    let curseRisk = 0;
    let spendScore = 0;

    boughtItems.forEach((item) => {
      const itemScore = Heroes.scoreItem(hero, item);
      gearScore += Math.max(-4, itemScore);
      curseRisk += item.risk;
      spendScore += state.prices[item.id] || item.basePrice;
      item.tags.forEach((tag) => {
        if (hero.quest.recommendedTags.includes(tag)) matchedTags.add(tag);
      });
    });

    const matchBonus = matchedTags.size * 0.08;
    const base = 0.38 + hero.level * 0.055 + state.reputation * 0.006;
    const difficultyPenalty = hero.quest.difficulty * 0.09;
    const gearBonus = Math.max(-0.16, Math.min(0.32, gearScore * 0.018));
    const cursePenalty = Math.max(0, curseRisk - hero.riskTolerance * 0.55) * 0.32;
    const supplyPenalty = boughtItems.length === 0 ? 0.18 : boughtItems.length === 1 ? 0.08 : 0;
    const chance = Heroes.clamp(base + matchBonus + gearBonus - difficultyPenalty - cursePenalty - supplyPenalty, 0.08, 0.92);
    const roll = Math.random();

    let status = "success";
    let repDelta = 0;
    let goldDelta = 0;
    let story = "";

    if (roll <= chance) {
      status = Math.random() < 0.18 + curseRisk * 0.14 ? "famous" : "success";
      goldDelta = Math.floor(randRange(hero.quest.reward) * (status === "famous" ? 0.16 : 0.08));
      repDelta = status === "famous" ? 3 : 1;
      hero.level += status === "famous" ? 1 : Math.random() < 0.35 ? 1 : 0;
      hero.loyalty += 3 + matchedTags.size;
      story = `${hero.name} survived ${hero.quest.name}. ${bestItemLine(boughtItems, hero)} They praise your counter.`;
    } else if (roll <= chance + 0.22) {
      status = "injured";
      repDelta = boughtItems.length ? 0 : -1;
      hero.loyalty += boughtItems.length ? 1 : -1;
      story = `${hero.name} crawled back injured from ${hero.quest.name}. Repairs and healing may sell tomorrow.`;
    } else if (roll <= chance + 0.38) {
      status = "failed";
      repDelta = curseRisk > 0.25 ? -2 : -1;
      hero.loyalty -= 3;
      story = `${hero.name} failed the quest and blames ${curseRisk > 0.25 ? "the cursed merchandise" : "bad luck"}.`;
    } else {
      status = "missing";
      repDelta = curseRisk > 0.25 ? -4 : -2;
      hero.loyalty -= 6;
      story = `${hero.name} did not return from ${hero.quest.name}. Rumors reach town before dawn.`;
    }

    if (curseRisk > 0.45 && Math.random() < curseRisk) {
      repDelta -= 1;
      story += " A curse left claw marks on your reputation.";
    }

    hero.memory.push(memoryLine(status, boughtItems));
    hero.memory = hero.memory.slice(-5);
    hero.survivalHistory.push(status);
    hero.survivalHistory = hero.survivalHistory.slice(-8);
    hero.gold = Math.max(0, hero.gold + goldDelta + Math.floor(spendScore * 0.08));

    return {
      heroId: hero.id,
      heroName: hero.name,
      className: hero.className,
      questName: hero.quest.name,
      status,
      chance,
      repDelta,
      goldDelta,
      items: boughtItems.map((item) => item.name),
      story
    };
  }

  function bestItemLine(items, hero) {
    if (!items.length) return "No purchase helped, which is awkward.";
    const best = items
      .map((item) => ({ item, score: Heroes.scoreItem(hero, item) }))
      .sort((a, b) => b.score - a.score)[0].item;
    if (best.risk > 0.25) return `${best.name} helped, but everyone heard whispering.`;
    return `${best.name} made the difference.`;
  }

  function memoryLine(status, items) {
    if (!items.length) return `${status}: bought nothing`;
    return `${status}: bought ${items.slice(0, 2).map((item) => item.name).join(", ")}`;
  }

  window.DSTDungeon = {
    simulate
  };
})();
