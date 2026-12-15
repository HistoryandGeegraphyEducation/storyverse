(() => {
  "use strict";
  const world = document.getElementById("scene-world");
  const base = document.getElementById("joystick-base");
  const knob = document.getElementById("joystick-knob");
  const coords = document.getElementById("coordinates");
  const clock = document.getElementById("local-time");
  if (!world || !base || !knob) return;

  const state = { x: 0, y: 0, targetX: 0, targetY: 0, pointer: null };
  const maxTravel = 31;
  const maxTilt = 12;

  function setTarget(x, y) {
    const length = Math.hypot(x, y);
    const scale = length > 1 ? 1 / length : 1;
    state.targetX = x * scale;
    state.targetY = y * scale;
    knob.style.left = `calc(50% + ${state.targetX * maxTravel}px)`;
    knob.style.top = `calc(50% + ${state.targetY * maxTravel}px)`;
  }

  function readPointer(event) {
    const rect = base.getBoundingClientRect();
    const radius = rect.width * .5 - 22;
    const dx = (event.clientX - (rect.left + rect.width / 2)) / radius;
    const dy = (event.clientY - (rect.top + rect.height / 2)) / radius;
    const length = Math.hypot(dx, dy);
    const factor = length > 1 ? 1 / length : 1;
    setTarget(dx * factor, dy * factor);
  }

  base.addEventListener("pointerdown", event => {
    state.pointer = event.pointerId;
    base.setPointerCapture(event.pointerId);
    readPointer(event);
  });
  base.addEventListener("pointermove", event => {
    if (state.pointer === event.pointerId) readPointer(event);
  });
  function releasePointer(event) {
    if (state.pointer !== event.pointerId) return;
    state.pointer = null;
    setTarget(0, 0);
  }
  base.addEventListener("pointerup", releasePointer);
  base.addEventListener("pointercancel", releasePointer);
  base.addEventListener("lostpointercapture", () => {
    state.pointer = null;
    setTarget(0, 0);
  });

  const keys = new Set(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","w","a","s","d"]);
  window.addEventListener("keydown", event => {
    if (!keys.has(event.key)) return;
    if (event.target && /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    event.preventDefault();
    const pressed = new Set();
    keys.forEach(key => { if (key.length === 1 && key === key.toLowerCase()) pressed.add(key); });
    // Track held keys so diagonal movement remains normalized.
    held.add(event.key.toLowerCase());
    updateKeys();
  });
  const held = new Set();
  function updateKeys() {
    const x = (held.has("d") || held.has("arrowright") ? 1 : 0) - (held.has("a") || held.has("arrowleft") ? 1 : 0);
    const y = (held.has("s") || held.has("arrowdown") ? 1 : 0) - (held.has("w") || held.has("arrowup") ? 1 : 0);
    if (state.pointer === null) setTarget(x, y);
  }
  window.addEventListener("keyup", event => {
    held.delete(event.key.toLowerCase());
    updateKeys();
  });
  window.addEventListener("blur", () => { held.clear(); setTarget(0, 0); });

  function animate() {
    state.x += (state.targetX - state.x) * .13;
    state.y += (state.targetY - state.y) * .13;
    const rotateY = state.x * maxTilt;
    const rotateX = 8 - state.y * maxTilt;
    const moveX = -state.x * 34;
    const moveY = -state.y * 25;
    world.style.transform = `translate(calc(-50% + ${moveX}px), calc(-50% + ${moveY}px)) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    if (coords) coords.textContent = `X ${(state.x * 99).toFixed(1)} / Y ${(state.y * 99).toFixed(1)}`;
    requestAnimationFrame(animate);
  }

  function updateClock() {
    if (!clock) return;
    clock.textContent = new Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
    }).format(new Date());
  }
  updateClock();
  window.setInterval(updateClock, 1000);
  animate();
})();