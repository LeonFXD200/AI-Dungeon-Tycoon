(function () {
  "use strict";

  const Events = [
    {
      id: "famous_discount",
      title: "Famous Hero Wants a Discount",
      text: "A polished champion offers publicity instead of full payment.",
      choices: [
        {
          label: "Give discount",
          effect(state) {
            state.gold -= 12;
            state.prestige += 1;
            state.reputation += 2;
            return "You buy goodwill with 12 gold. Prestige rises.";
          }
        },
        {
          label: "Full price",
          effect(state) {
            state.gold += 10;
            state.reputation -= 1;
            return "The champion pays, loudly. Gold rises. Trust dips.";
          }
        }
      ]
    },
    {
      id: "whisper_sword",
      title: "Cursed Sword Whispers",
      text: "A blade on display starts recommending itself to customers.",
      choices: [
        {
          label: "Lock it up",
          effect(state) {
            state.security += 1;
            state.mystique -= 1;
            return "Security improves. Occult buyers get bored.";
          }
        },
        {
          label: "Let it sell",
          effect(state) {
            state.mystique += 2;
            state.reputation -= 1;
            state.gold += 16;
            return "Mystique and gold rise. Reputation winces.";
          }
        }
      ]
    },
    {
      id: "guild_inspection",
      title: "Guild Inspection",
      text: "The Adventurer's Guild checks your unsafe item shelf.",
      choices: [
        {
          label: "Cooperate",
          effect(state) {
            state.reputation += 2;
            state.gold -= 8;
            return "You pay minor fees. Guild trust improves.";
          }
        },
        {
          label: "Hide stock",
          effect(state) {
            state.mystique += 1;
            state.reputation -= 2;
            return "You hide the worst relics. Rumors spread.";
          }
        }
      ]
    },
    {
      id: "beginner_overbuy",
      title: "Beginner Reaches for Doom",
      text: "A new adventurer asks for something far too cursed.",
      choices: [
        {
          label: "Protect them",
          effect(state) {
            state.reputation += 3;
            state.gold -= 6;
            return "You steer them to safe gear. Good people notice.";
          }
        },
        {
          label: "Take gold",
          effect(state) {
            state.gold += 22;
            state.reputation -= 3;
            state.mystique += 1;
            return "Profit now. Consequences later.";
          }
        }
      ]
    },
    {
      id: "cheap_potions",
      title: "Suspicious Potion Crate",
      text: "A supplier offers cheap potions with hand-written labels.",
      choices: [
        {
          label: "Buy crate",
          effect(state) {
            state.gold -= 18;
            state.inventory.minor_healing.qty += 5;
            state.inventory.antidote_kit.qty += 2;
            state.reputation -= 1;
            return "Stock increases cheaply. Labels smell like soup.";
          }
        },
        {
          label: "Refuse",
          effect(state) {
            state.reputation += 1;
            return "No bargain today. Customers trust your standards.";
          }
        }
      ]
    },
    {
      id: "noble_blade",
      title: "Noble Custom Order",
      text: "A noble wants a gleaming blade by tomorrow.",
      choices: [
        {
          label: "Accept",
          effect(state) {
            state.gold += 38;
            state.prestige += 1;
            state.inventory.shortsword.qty = Math.max(0, state.inventory.shortsword.qty - 1);
            return "You fulfill the order. Nobles learn your name.";
          }
        },
        {
          label: "Decline",
          effect(state) {
            state.reputation += 1;
            return "No rushed work. Adventurers respect the honesty.";
          }
        }
      ]
    },
    {
      id: "thief",
      title: "Relic Shelf Thief",
      text: "Someone tests your security near the cursed shelf.",
      choices: [
        {
          label: "Chase",
          effect(state) {
            const success = Math.random() < 0.45 + state.security * 0.12;
            if (success) {
              state.security += 1;
              return "Caught. Security improves.";
            }
            state.gold = Math.max(0, state.gold - 18);
            return "They escape with valuables worth 18 gold.";
          }
        },
        {
          label: "Let guard handle it",
          effect(state) {
            state.gold = Math.max(0, state.gold - Math.max(0, 14 - state.security * 3));
            state.security += 1;
            return "Guard learns. Losses stay contained.";
          }
        }
      ]
    },
    {
      id: "rich_return",
      title: "Rich Hero Returns",
      text: "A grateful survivor buys gifts for the whole shop.",
      choices: [
        {
          label: "Celebrate",
          effect(state) {
            state.gold += 34;
            state.reputation += 2;
            return "Gold and goodwill flood the counter.";
          }
        },
        {
          label: "Upsell",
          effect(state) {
            state.gold += 52;
            state.reputation -= 1;
            return "Big sale. Slightly tacky.";
          }
        }
      ]
    },
    {
      id: "soup_potions",
      title: "Potion Soup Curse",
      text: "Healing potions taste like soup today. Nobody asked for this.",
      choices: [
        {
          label: "Rename batch",
          effect(state) {
            state.mystique += 1;
            state.gold += 12;
            return "Limited edition sells strangely well.";
          }
        },
        {
          label: "Refund batch",
          effect(state) {
            state.gold -= 10;
            state.reputation += 2;
            return "Refunds sting. Trust improves.";
          }
        }
      ]
    },
    {
      id: "rival_rumors",
      title: "Rival Shop Spreads Rumors",
      text: "A rival claims your lanterns reveal embarrassing truths.",
      choices: [
        {
          label: "Mock them",
          effect(state) {
            state.prestige += 1;
            state.mystique += 1;
            return "Your reply becomes tavern entertainment.";
          }
        },
        {
          label: "Stay dignified",
          effect(state) {
            state.reputation += 2;
            return "Quiet confidence lands well.";
          }
        }
      ]
    }
  ];

  function maybeRoll(state) {
    if (state.eventResolvedToday || state.pendingEvent) return null;
    const chance = Math.min(0.66, 0.26 + state.mystique * 0.045 + state.day * 0.012);
    if (Math.random() > chance) return null;
    const event = Events[Math.floor(Math.random() * Events.length)];
    state.pendingEvent = event.id;
    return event;
  }

  function get(id) {
    return Events.find((event) => event.id === id);
  }

  function resolve(state, choiceIndex) {
    const event = get(state.pendingEvent);
    if (!event) return "No event.";
    const choice = event.choices[choiceIndex] || event.choices[0];
    const message = choice.effect(state);
    state.pendingEvent = null;
    state.eventResolvedToday = true;
    return `${event.title}: ${message}`;
  }

  window.DSTEvents = {
    all: Events,
    maybeRoll,
    get,
    resolve
  };
})();
