(() => {
  "use strict";

  const timeNode = document.getElementById("local-time");
  const portals = document.querySelectorAll(".portal-card");

  function updateClock() {
    if (!timeNode) return;
    const now = new Date();
    const time = new Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }).format(now);
    timeNode.textContent = `LOCAL TIME ${time}`;
  }

  portals.forEach((portal) => {
    portal.addEventListener("keydown", (event) => {
      if (event.key === " ") {
        event.preventDefault();
        portal.click();
      }
    });
  });

  updateClock();
  window.setInterval(updateClock, 1000);
})();
