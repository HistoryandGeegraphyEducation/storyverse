(() => {
  "use strict";
  const room = document.getElementById("room");
  const base = document.getElementById("joystick");
  const knob = document.getElementById("joystick-knob");
  if (!room || !base || !knob) return;

  const state = { x: 0, y: 0, targetX: 0, targetY: 0, pointer: null };
  const travel = 32;

  function setTarget(x, y) {
    const length = Math.hypot(x, y);
    const factor = length > 1 ? 1 / length : 1;
    state.targetX = x * factor;
    state.targetY = y * factor;
    knob.style.left = `calc(50% + ${state.targetX * travel}px)`;
    knob.style.top = `calc(50% + ${state.targetY * travel}px)`;
  }

  function move(event) {
    const rect = base.getBoundingClientRect();
    const radius = rect.width / 2 - 23;
    const x = (event.clientX - rect.left - rect.width / 2) / radius;
    const y = (event.clientY - rect.top - rect.height / 2) / radius;
    setTarget(x, y);
  }

  base.addEventListener("pointerdown", event => {
    state.pointer = event.pointerId;
    base.setPointerCapture(event.pointerId);
    move(event);
  });
  base.addEventListener("pointermove", event => {
    if (state.pointer === event.pointerId) move(event);
  });
  function release(event) {
    if (state.pointer !== event.pointerId) return;
    state.pointer = null;
    setTarget(0, 0);
  }
  base.addEventListener("pointerup", release);
  base.addEventListener("pointercancel", release);
  base.addEventListener("lostpointercapture", () => {
    state.pointer = null;
    setTarget(0, 0);
  });

  function animate() {
    state.x += (state.targetX - state.x) * .12;
    state.y += (state.targetY - state.y) * .12;
    const x = -state.x * 62;
    const y = state.y * 42;
    const turn = state.x * 9;
    const pitch = state.y * 5;
    room.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotateY(${turn}deg) rotateX(${pitch}deg)`;
    requestAnimationFrame(animate);
  }
  animate();
})();