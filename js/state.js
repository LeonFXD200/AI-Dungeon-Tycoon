(function () {
  "use strict";

  const STORAGE_KEY = "ai-dungeon-shop-tycoon-v1";
  const Data = window.DSTData;

  function startingInventory() {
    const inventory = {};
    const prices = {};
    Data.items.forEach((item) => {
      inventory[item.id] = {
        qty: ["minor_healing", "antidote_kit", "shortsword", "leather_armor", "barrier_scroll", "torch_bundle"].includes(item.id) ? 2 : 0
      };
      prices[item.id] = item.basePrice;
    });
    return { inventory, prices };
  }

  function createDefaultState() {
    const stock = startingInventory();
    return {
      version: 1,
      day: 1,
      phase: "morning",
      gold: 150,
      reputation: 12,
      prestige: 1,
      efficiency: 1,
      security: 1,
      mystique: 1,
      storage: 32,
      heroes: [],
      inventory: stock.inventory,
      prices: stock.prices,
      currentCategory: "All",
      activeHero: null,
      heroQueue: [],
      dungeonQueue: [],
      dayResults: null,
      pendingEvent: null,
      eventResolvedToday: false,
      log: [
        "Day 1. You open beside the dungeon with warm lamps, stocked shelves, and questionable confidence."
      ],
      totals: {
        goldEarned: 0,
        itemsSold: 0,
        heroesServed: 0,
        heroesSurvived: 0,
        heroesLost: 0
      }
    };
  }

  function normalize(state) {
    const fresh = createDefaultState();
    const merged = Object.assign(fresh, state || {});
    merged.inventory = Object.assign(fresh.inventory, merged.inventory || {});
    merged.prices = Object.assign(fresh.prices, merged.prices || {});
    Data.items.forEach((item) => {
      if (!merged.inventory[item.id]) merged.inventory[item.id] = { qty: 0 };
      if (!Number.isFinite(merged.inventory[item.id].qty)) merged.inventory[item.id].qty = 0;
      if (!Number.isFinite(merged.prices[item.id])) merged.prices[item.id] = item.basePrice;
    });
    if (!Array.isArray(merged.log)) merged.log = fresh.log;
    if (!Array.isArray(merged.heroes)) merged.heroes = [];
    if (!Array.isArray(merged.heroQueue)) merged.heroQueue = [];
    if (!Array.isArray(merged.dungeonQueue)) merged.dungeonQueue = [];
    return merged;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return normalize(raw ? JSON.parse(raw) : null);
    } catch (error) {
      return createDefaultState();
    }
  }

  function save(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function clear() {
    localStorage.removeItem(STORAGE_KEY);
  }

  window.DSTState = {
    createDefaultState,
    load,
    save,
    clear
  };
})();
