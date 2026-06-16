(function () {
  "use strict";

  const Data = window.DSTData;
  const Game = window.DSTGame;
  const Events = window.DSTEvents;
  const Heroes = window.DSTHeroes;

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function itemTags(item) {
    return item.tags.slice(0, 4).map((tag) => `<span class="tag${item.category === "Cursed" ? " magic" : ""}">${esc(tag)}</span>`).join("");
  }

  function renderStats() {
    const state = Game.state;
    const used = Game.stockUsed();
    document.getElementById("stats").innerHTML = [
      ["Day", state.day],
      ["Gold", state.gold],
      ["Rep", state.reputation],
      ["Stock", `${used}/${state.storage}`],
      ["Phase", state.phase]
    ].map(([label, value]) => `<span class="stat-pill"><strong>${label}</strong> ${esc(value)}</span>`).join("");
  }

  function renderLog() {
    document.getElementById("log").innerHTML = Game.state.log
      .map((entry) => `<div class="log-entry">${esc(entry)}</div>`)
      .join("");
  }

  function renderScene() {
    const icons = Data.items
      .filter((item) => Game.state.inventory[item.id].qty > 0)
      .slice(0, 15)
      .map((item) => `<span title="${esc(item.name)}">${item.icon}</span>`)
      .join("");
    return `
      <div class="shop-window" aria-label="Cozy fantasy shop">
        <div class="shelf-icons">${icons || "<span>🧹</span><span>🪙</span><span>🕯️</span>"}</div>
        <div class="counter"></div>
      </div>
    `;
  }

  function renderShopStats() {
    const state = Game.state;
    return `
      <div class="panel">
        <h2>Shop</h2>
        <div class="shop-stats-grid">
          ${meter("Prestige", state.prestige)}
          ${meter("Efficiency", state.efficiency)}
          ${meter("Security", state.security)}
          ${meter("Mystique", state.mystique)}
        </div>
      </div>
    `;
  }

  function meter(label, value) {
    return `<div class="meter"><div class="meter-label">${esc(label)}</div><div class="meter-value">${esc(value)}</div></div>`;
  }

  function renderTabs() {
    const categories = ["All", ...Data.categories];
    return `<div class="category-tabs">${categories.map((cat) => `
      <button class="small ${Game.state.currentCategory === cat ? "active" : ""}" data-action="category" data-category="${esc(cat)}">${esc(cat)}</button>
    `).join("")}</div>`;
  }

  function filteredItems() {
    const category = Game.state.currentCategory || "All";
    return Data.items.filter((item) => category === "All" || item.category === category);
  }

  function renderInventory(mode) {
    const state = Game.state;
    const cards = filteredItems().map((item) => {
      const qty = state.inventory[item.id].qty;
      const price = state.prices[item.id];
      const priceDelta = Math.round((price / item.basePrice - 1) * 100);
      const score = state.activeHero ? Heroes.scoreItem(state.activeHero, item) : null;
      const canSell = mode === "sell" && qty > 0 && state.activeHero && price <= state.activeHero.gold;
      return `
        <article class="item-card ${item.category === "Cursed" ? "cursed" : ""}">
          <div class="item-top">
            <div>
              <h3 class="item-name">${esc(item.name)}</h3>
              <div class="item-meta">
                <span class="tag">${esc(item.category)}</span>
                <span class="tag">${esc(item.rarity)}</span>
                ${item.risk > 0.24 ? '<span class="tag bad">risky</span>' : '<span class="tag good">safe-ish</span>'}
              </div>
            </div>
            <div class="item-icon">${item.icon}</div>
          </div>
          <div class="item-blurb">${esc(item.blurb)}</div>
          <div class="tag-row">${itemTags(item)}</div>
          <div class="price-row">
            <span>Stock: <strong>${qty}</strong></span>
            <span class="price">${price}g <small>(${priceDelta >= 0 ? "+" : ""}${priceDelta}%)</small></span>
          </div>
          ${mode === "buy" ? `
            <div class="price-controls">
              <button class="small" data-action="price" data-id="${item.id}" data-delta="-2">-2g</button>
              <button class="small" data-action="price" data-id="${item.id}" data-delta="2">+2g</button>
            </div>
            <div class="item-actions">
              <button data-action="buy" data-id="${item.id}" data-qty="1">Buy 1 (${item.cost}g)</button>
              <button data-action="buy" data-id="${item.id}" data-qty="5">Buy 5 (${item.cost * 5}g)</button>
            </div>
          ` : `
            <div class="item-actions">
              <span class="tag ${score >= 7 ? "good" : score < 1 ? "bad" : ""}">match ${Math.round(score)}</span>
              <button data-action="sell" data-id="${item.id}" ${canSell ? "" : "disabled"}>Sell</button>
            </div>
          `}
        </article>
      `;
    }).join("");
    return `${renderTabs()}<div class="grid inventory-grid">${cards}</div>`;
  }

  function renderMorning() {
    const event = Game.state.pendingEvent ? Events.get(Game.state.pendingEvent) : null;
    return `
      <div class="phase-head">
        <div>
          <h1 class="phase-title">Morning Stock</h1>
          <p class="phase-copy">Buy goods, tune prices, then open the counter.</p>
        </div>
        <button data-action="start-day">Open Shop</button>
      </div>
      ${event ? renderEventBanner(event) : ""}
      <div class="shop-scene">
        ${renderScene()}
        ${renderShopStats()}
      </div>
      <div class="panel">
        <h2>Suppliers</h2>
        ${renderInventory("buy")}
      </div>
      <div class="grid inventory-grid" style="margin-top:12px">
        ${upgradeCard("storage", "Storage", `Capacity ${Game.state.storage}`)}
        ${upgradeCard("prestige", "Prestige", "Richer customers")}
        ${upgradeCard("efficiency", "Efficiency", "More daily heroes")}
        ${upgradeCard("security", "Security", "Less theft and curse trouble")}
        ${upgradeCard("mystique", "Mystique", "Stranger events")}
      </div>
    `;
  }

  function upgradeCard(kind, title, body) {
    const costs = { storage: 75, prestige: 90, efficiency: 95, security: 85, mystique: 100 };
    return `
      <article class="upgrade-card">
        <h3 class="item-name">${esc(title)}</h3>
        <div class="item-blurb">${esc(body)}</div>
        <button data-action="upgrade" data-kind="${esc(kind)}">Upgrade ${costs[kind]}g</button>
      </article>
    `;
  }

  function renderEventBanner(event) {
    return `
      <div class="event-banner">
        <div>
          <strong>${esc(event.title)}</strong>
          <div class="item-blurb">${esc(event.text)}</div>
        </div>
        <button data-action="show-event">Choose</button>
      </div>
    `;
  }

  function renderDay() {
    const hero = Game.state.activeHero;
    if (!hero) {
      return `<div class="empty">No hero at counter.</div>`;
    }
    const classInfo = Data.heroClasses[hero.className];
    const sold = hero.bought.length ? hero.bought.map((id) => Data.itemsById[id].name).join(", ") : "Nothing yet.";
    return `
      <div class="phase-head">
        <div>
          <h1 class="phase-title">Serve Heroes</h1>
          <p class="phase-copy">${Game.state.heroQueue.length} more waiting after this customer.</p>
        </div>
        <div class="button-row">
          <button data-action="recommend">Recommend Best</button>
          <button class="ghost" data-action="refuse">Refuse Danger</button>
          <button data-action="finish-hero">Send to Dungeon</button>
        </div>
      </div>
      <div class="day-layout">
        <aside class="hero-panel">
          <div class="hero-title">
            <div>
              <h2 class="hero-name">${esc(hero.name)}</h2>
              <div class="hero-meta">
                <span class="tag">${esc(hero.className)}</span>
                <span class="tag">${esc(hero.personality)}</span>
                <span class="tag">Lv ${hero.level}</span>
                <span class="tag">${hero.gold}g</span>
              </div>
            </div>
            <div class="hero-avatar">${classInfo.icon}</div>
          </div>
          <p class="hero-quote">${esc(hero.quote)}</p>
          <div class="need-list">
            <div class="need"><strong>Quest:</strong> ${esc(hero.quest.name)}</div>
            <div class="need"><strong>Hazards:</strong> ${esc(hero.quest.hazards.join(", "))}</div>
            <div class="need"><strong>Best tags:</strong> ${esc(hero.quest.recommendedTags.join(", "))}</div>
          </div>
          <h3>Cart</h3>
          <div class="sold-list">${esc(sold)}</div>
        </aside>
        <section class="panel">
          <h2>Counter Stock</h2>
          ${renderInventory("sell")}
        </section>
      </div>
    `;
  }

  function renderDungeon() {
    return `
      <div class="phase-head">
        <div>
          <h1 class="phase-title">Evening Dungeon</h1>
          <p class="phase-copy">${Game.state.dungeonQueue.length} heroes test your merchandise.</p>
        </div>
        <button data-action="run-dungeon">Resolve Quests</button>
      </div>
      <div class="shop-scene">
        ${renderScene()}
        <div class="panel">
          <h2>Expeditions</h2>
          <div class="need-list">
            ${Game.state.dungeonQueue.map((hero) => `<div class="need">${esc(hero.name)} enters ${esc(hero.quest.name)} with ${hero.bought.length} item(s).</div>`).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function renderNight() {
    const summary = Game.state.dayResults;
    if (!summary) return `<div class="empty">No ledger yet.</div>`;
    return `
      <div class="phase-head">
        <div>
          <h1 class="phase-title">Night Ledger</h1>
          <p class="phase-copy">Rumor: ${esc(summary.rumor)}</p>
        </div>
        <button data-action="next-day">Next Day</button>
      </div>
      <section class="summary-panel">
        <h2>Day ${summary.day} Summary</h2>
        <div class="summary-grid">
          ${summaryStat("Dungeon Bonus", `${summary.goldEarned}g`)}
          ${summaryStat("Heroes Served", summary.heroesServed)}
          ${summaryStat("Survived", summary.heroesSurvived)}
          ${summaryStat("Lost/Failed", summary.heroesLost)}
          ${summaryStat("Rep Change", summary.reputationChange >= 0 ? `+${summary.reputationChange}` : summary.reputationChange)}
        </div>
        <div class="grid result-grid">
          ${summary.results.map(renderResult).join("")}
        </div>
      </section>
    `;
  }

  function summaryStat(label, value) {
    return `<div class="summary-stat"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`;
  }

  function renderResult(result) {
    const statusText = result.status === "famous" ? "success + fame" : result.status;
    return `
      <article class="result-card ${esc(result.status)}">
        <div class="result-top">
          <h3 class="item-name">${esc(result.heroName)}</h3>
          <span class="tag">${esc(statusText)}</span>
        </div>
        <div class="item-meta">
          <span class="tag">${esc(result.className)}</span>
          <span class="tag">${Math.round(result.chance * 100)}% odds</span>
          <span class="tag ${result.repDelta >= 0 ? "good" : "bad"}">${result.repDelta >= 0 ? "+" : ""}${result.repDelta} rep</span>
        </div>
        <div class="result-story">${esc(result.story)}</div>
      </article>
    `;
  }

  function showEventModal() {
    const event = Events.get(Game.state.pendingEvent);
    if (!event) return;
    showModal(`
      <h2>${esc(event.title)}</h2>
      <p>${esc(event.text)}</p>
      <div class="button-row">
        ${event.choices.map((choice, index) => `<button data-action="resolve-event" data-choice="${index}">${esc(choice.label)}</button>`).join("")}
      </div>
    `);
  }

  function showHelp() {
    showModal(`
      <h2>How To Play</h2>
      <p>Morning: buy stock and set prices. Day: sell useful gear to each hero. Evening: resolve dungeon results. Night: read the ledger.</p>
      <p>Good matches raise loyalty and survival odds. Cursed items pay well but can damage reputation.</p>
      <div class="button-row"><button data-action="close-modal">Got it</button></div>
    `);
  }

  function showModal(html) {
    document.getElementById("modal").innerHTML = html;
    document.getElementById("modal-layer").classList.remove("hidden");
  }

  function closeModal() {
    document.getElementById("modal-layer").classList.add("hidden");
    document.getElementById("modal").innerHTML = "";
  }

  function render() {
    renderStats();
    renderLog();
    const phase = Game.state.phase;
    const screen = document.getElementById("screen");
    if (phase === "morning") screen.innerHTML = renderMorning();
    else if (phase === "day") screen.innerHTML = renderDay();
    else if (phase === "dungeon") screen.innerHTML = renderDungeon();
    else screen.innerHTML = renderNight();

    if (Game.state.pendingEvent && phase === "day") showEventModal();
  }

  function handleClick(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "buy") Game.buyStock(button.dataset.id, Number(button.dataset.qty));
    if (action === "price") Game.changePrice(button.dataset.id, Number(button.dataset.delta));
    if (action === "category") Game.setCategory(button.dataset.category);
    if (action === "start-day") Game.startDay();
    if (action === "sell") Game.sellItem(button.dataset.id);
    if (action === "recommend") Game.recommendBest();
    if (action === "refuse") Game.refuseDanger();
    if (action === "finish-hero") Game.finishHero();
    if (action === "run-dungeon") Game.runDungeon();
    if (action === "next-day") Game.nextDay();
    if (action === "show-event") showEventModal();
    if (action === "resolve-event") {
      Game.resolveEvent(Number(button.dataset.choice));
      closeModal();
    }
    if (action === "close-modal") closeModal();
    if (action === "upgrade") Game.upgrade(button.dataset.kind);
  }

  window.DSTUI = {
    render,
    handleClick,
    showHelp,
    closeModal
  };
})();
