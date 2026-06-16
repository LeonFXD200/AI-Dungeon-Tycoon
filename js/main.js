(function () {
  "use strict";

  window.addEventListener("DOMContentLoaded", () => {
    const Game = window.DSTGame;
    Game.init();
    window.DSTUI.render();

    document.body.addEventListener("click", window.DSTUI.handleClick);

    document.getElementById("btn-save").addEventListener("click", () => {
      Game.save();
      Game.addLog("Game saved.");
      Game.render();
    });

    document.getElementById("btn-help").addEventListener("click", () => {
      window.DSTUI.showHelp();
    });

    document.getElementById("btn-reset").addEventListener("click", () => {
      if (confirm("Reset AI Dungeon Shop Tycoon?")) {
        Game.reset();
      }
    });

    document.getElementById("modal-layer").addEventListener("click", (event) => {
      if (event.target.id === "modal-layer") window.DSTUI.closeModal();
    });
  });
})();
