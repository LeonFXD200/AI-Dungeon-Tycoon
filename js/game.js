(function () {
  "use strict";

  const Data = window.DSTData;
  const State = window.DSTState;
  const Heroes = window.DSTHeroes;
  const Dungeon = window.DSTDungeon;
  const Events = window.DSTEvents;

  const Game = {
    state: null,

    init() {
      this.state = State.load();
      this.save();
    },

    save() {
      State.save(this.state);
    },

    reset() {
      State.clear();
      this.state = State.createDefaultState();
      this.save();
      this.render();
    },

    render() {
      if (window.DSTUI) window.DSTUI.render();
    },

    addLog(message) {
      this.state.log.unshift(message);
      this.state.log = this.state.log.slice(0, 70);
    },

    stockUsed() {
      return Object.values(this.state.inventory).reduce((sum, slot) => sum + slot.qty, 0);
    },

    buyStock(itemId, qty) {
      const item = Data.itemsById[itemId];
      if (!item) return;
      const amount = Math.max(1, qty);
      const cost = item.cost * amount;
      if (this.stockUsed() + amount > this.state.storage) {
        this.addLog("Storage full. Upgrade later or sell stock first.");
      } else if (this.state.gold < cost) {
        this.addLog(`Need ${cost} gold to buy ${amount} ${item.name}.`);
      } else {
        this.state.gold -= cost;
        this.state.inventory[itemId].qty += amount;
        this.addLog(`Bought ${amount} ${item.name} for ${cost} gold.`);
      }
      this.save();
      this.render();
    },

    changePrice(itemId, delta) {
      const item = Data.itemsById[itemId];
      if (!item) return;
      const next = Heroes.clamp((this.state.prices[itemId] || item.basePrice) + delta, Math.max(1, Math.floor(item.basePrice * 0.5)), Math.ceil(item.basePrice * 2.5));
      this.state.prices[itemId] = next;
      this.save();
      this.render();
    },

    setCategory(category) {
      this.state.currentCategory = category;
      this.save();
      this.render();
    },

    startDay() {
      if (this.state.phase !== "morning") return;
      Events.maybeRoll(this.state);
      this.state.heroQueue = Heroes.generateQueue(this.state);
      this.state.dungeonQueue = [];
      this.state.dayResults = null;
      this.state.activeHero = this.state.heroQueue.shift() || null;
      this.state.phase = "day";
      this.addLog(`Day ${this.state.day} opens. ${1 + this.state.heroQueue.length} heroes approach the counter.`);
      this.save();
      this.render();
    },

    sellItem(itemId) {
      const hero = this.state.activeHero;
      const item = Data.itemsById[itemId];
      if (!hero || !item) return;
      const price = this.state.prices[itemId] || item.basePrice;
      const slot = this.state.inventory[itemId];
      const personality = Data.personalities[hero.personality];
      if (!slot.qty) {
        this.addLog(`${item.name} is out of stock.`);
      } else if (price > hero.gold) {
        this.addLog(`${hero.name} cannot afford ${item.name}.`);
      } else if (price / item.basePrice > personality.priceTolerance + hero.loyalty * 0.006 && Math.random() > personality.patience) {
        hero.loyalty -= 1;
        this.state.reputation -= 1;
        this.addLog(`${hero.name} rejects the price on ${item.name}.`);
      } else if (item.category === "Cursed" && item.risk > personality.curseTolerance + hero.riskTolerance * 0.45 && hero.personality !== "Reckless" && Math.random() < 0.55) {
        this.addLog(`${hero.name} backs away from ${item.name}. Too cursed.`);
      } else {
        slot.qty -= 1;
        hero.gold -= price;
        hero.bought.push(item.id);
        this.state.gold += price;
        this.state.totals.goldEarned += price;
        this.state.totals.itemsSold += 1;
        const score = Heroes.scoreItem(hero, item);
        const margin = price - item.cost;
        if (score >= 7) {
          hero.loyalty += 2;
          this.state.reputation += price > item.basePrice * 1.7 ? 0 : 1;
          this.addLog(`${hero.name} buys ${item.name}. Good match. Profit ${margin}.`);
        } else if (score < 1 || (item.category === "Cursed" && item.risk > 0.35)) {
          hero.loyalty -= 1;
          this.state.reputation -= 1;
          this.addLog(`${hero.name} buys ${item.name}. Risky sale. Profit ${margin}.`);
        } else {
          this.addLog(`${hero.name} buys ${item.name}. Profit ${margin}.`);
        }
      }
      this.save();
      this.render();
    },

    recommendBest() {
      const hero = this.state.activeHero;
      if (!hero) return;
      const best = Heroes.bestAffordableItem(hero, this.state);
      if (!best) {
        this.addLog(`No affordable useful stock for ${hero.name}.`);
        return;
      }
      this.addLog(`Recommended ${best.item.name} to ${hero.name}.`);
      this.sellItem(best.item.id);
    },

    refuseDanger() {
      const hero = this.state.activeHero;
      if (!hero) return;
      const cursed = Data.items
        .filter((item) => item.category === "Cursed" && this.state.inventory[item.id].qty > 0)
        .sort((a, b) => b.risk - a.risk)[0];
      if (cursed) {
        hero.loyalty += hero.personality === "Reckless" ? -1 : 2;
        this.state.reputation += 1;
        this.addLog(`You refuse to push ${cursed.name}. ${hero.name} gets honest advice.`);
      } else {
        this.addLog("No cursed stock to refuse. Honesty still smells nice.");
      }
      this.save();
      this.render();
    },

    finishHero() {
      const hero = this.state.activeHero;
      if (!hero) return;
      this.state.totals.heroesServed += 1;
      this.state.dungeonQueue.push(hero);
      if (hero.bought.length) {
        const names = hero.bought.map((id) => Data.itemsById[id].name).join(", ");
        this.addLog(`${hero.name} leaves for ${hero.quest.name} with ${names}.`);
      } else {
        hero.loyalty -= 1;
        this.addLog(`${hero.name} leaves for ${hero.quest.name} empty-handed.`);
      }
      this.state.activeHero = this.state.heroQueue.shift() || null;
      if (!this.state.activeHero) {
        this.state.phase = "dungeon";
        this.addLog("Evening falls. Heroes enter the dungeon.");
      }
      this.save();
      this.render();
    },

    runDungeon() {
      if (this.state.phase !== "dungeon") return;
      const results = this.state.dungeonQueue.map((hero) => Dungeon.simulate(hero, this.state));
      let rep = 0;
      let gold = 0;
      let survived = 0;
      let lost = 0;
      results.forEach((result) => {
        rep += result.repDelta;
        gold += result.goldDelta;
        if (["success", "famous", "injured"].includes(result.status)) survived += 1;
        if (["failed", "missing"].includes(result.status)) lost += 1;
        this.addLog(result.story);
      });
      this.state.gold += gold;
      this.state.reputation = Math.max(-20, this.state.reputation + rep);
      this.state.totals.heroesSurvived += survived;
      this.state.totals.heroesLost += lost;
      this.state.dayResults = {
        day: this.state.day,
        goldEarned: gold,
        salesGold: results.reduce((sum, result) => sum + result.items.length, 0),
        heroesServed: results.length,
        heroesSurvived: survived,
        heroesLost: lost,
        reputationChange: rep,
        results,
        rumor: Heroes.pick(Data.rumors)
      };
      this.state.phase = "night";
      this.save();
      this.render();
    },

    nextDay() {
      if (this.state.phase !== "night") return;
      const rent = Math.max(8, 10 + Math.floor(this.state.prestige * 2) - Math.floor(this.state.reputation / 12));
      this.state.gold = Math.max(0, this.state.gold - rent);
      this.state.day += 1;
      this.state.phase = "morning";
      this.state.activeHero = null;
      this.state.heroQueue = [];
      this.state.dungeonQueue = [];
      this.state.dayResults = null;
      this.state.pendingEvent = null;
      this.state.eventResolvedToday = false;
      this.addLog(`Rent and taxes cost ${rent} gold. Day ${this.state.day} begins.`);
      this.save();
      this.render();
    },

    resolveEvent(choiceIndex) {
      const message = Events.resolve(this.state, choiceIndex);
      this.addLog(message);
      this.save();
      this.render();
    },

    upgrade(kind) {
      const costs = {
        storage: 75,
        prestige: 90,
        efficiency: 95,
        security: 85,
        mystique: 100
      };
      const cost = costs[kind];
      if (!cost) return;
      if (this.state.gold < cost) {
        this.addLog(`Need ${cost} gold for ${kind}.`);
        this.render();
        return;
      }
      this.state.gold -= cost;
      if (kind === "storage") this.state.storage += 12;
      else this.state[kind] += 1;
      this.addLog(`Upgraded ${kind} for ${cost} gold.`);
      this.save();
      this.render();
    }
  };

  window.DSTGame = Game;
})();
