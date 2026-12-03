export function createHotspots(T, camera, canvas, definitions, blockers, onEnter) {
  const pointer = new T.Vector2();
  const raycaster = new T.Raycaster();
  const look = new T.Vector3();
  const projected = new T.Vector3();
  const basePosition = new T.Vector3();
  const baseLook = new T.Vector3();
  const hitPosition = new T.Vector3();
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const highlight = new T.MeshBasicMaterial({
    color: '#ffe5ad', transparent: true, opacity: .19, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2
  });
  const tooltip = document.querySelector('#island-tooltip');
  const meshTargets = new Map();
  const ports = definitions.map(({ id, roots, anchor }) => {
    const label = document.querySelector(`#island-pins [data-room="${id}"]`);
    const entry = { id, roots, anchor, label, glow: [] };
    for (const root of roots) {
      root.traverse((node) => {
        if (node.isMesh && !node.isInstancedMesh) meshTargets.set(node, entry);
      });
    }
    return entry;
  });
  const targets = [...meshTargets.keys()];
  const surfaces = [...targets, ...blockers];
  const gestures = new Map();
  let hovered = null;
  let visible = true;
  let approach = null;
  let returning = null;

  function select(entry) {
    if (entry === hovered) return;
    if (hovered) {
      hovered.label.classList.remove('is-highlighted');
      for (const glow of hovered.glow) glow.visible = false;
    }
    hovered = entry;
    canvas.classList.toggle('is-interactive', Boolean(entry));
    tooltip.hidden = !entry;
    if (!entry) return;
    tooltip.replaceChildren(entry.label.querySelector('.pin-caption').content.cloneNode(true));
    entry.label.classList.add('is-highlighted');
    if (!entry.glow.length) {
      for (const mesh of targets) {
        if (meshTargets.get(mesh) !== entry) continue;
        const glow = new T.Mesh(mesh.geometry, highlight);
        glow.raycast = () => {};
        glow.renderOrder = 5;
        mesh.add(glow);
        entry.glow.push(glow);
      }
    }
    entry.glow.forEach((glow) => { glow.visible = true; });
  }

  function pick(event) {
    const box = canvas.getBoundingClientRect();
    pointer.set((event.clientX - box.left) / box.width * 2 - 1, 1 - (event.clientY - box.top) / box.height * 2);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(surfaces, false)[0];
    return hit ? meshTargets.get(hit.object) || null : null;
  }

  function setVisible(value) {
    visible = value;
    gestures.clear();
    select(null);
    if (!value && approach) approach.resolve();
    if (value && approach) {
      returning = { position: camera.position.clone(), look: look.clone(), start: performance.now() };
      approach.resolve();
      approach = null;
    }
  }

  function focus(id) {
    const port = ports.find((entry) => entry.id === id);
    if (!port || reduceMotion.matches || approach) return Promise.resolve();
    select(null);
    const from = camera.position.clone();
    const anchor = port.anchor();
    const distance = Math.max(6.15, Math.min(9.2, from.distanceTo(anchor) * .42));
    const end = from.clone().sub(anchor).setLength(distance).add(anchor);
    return new Promise((resolve) => {
      approach = { from, end, anchor, fromLook: look.clone(), start: performance.now(), resolve };
      returning = null;
    });
  }

  function frame(stamp, aim, width, height) {
    basePosition.copy(camera.position);
    baseLook.copy(aim);
    look.copy(aim);
    if (approach) {
      const t = Math.min(1, (stamp - approach.start) / 700);
      const ease = t * t * (3 - 2 * t);
      camera.position.lerpVectors(approach.from, approach.end, ease);
      look.lerpVectors(approach.fromLook, approach.anchor, ease);
      if (t === 1) approach.resolve();
    } else if (returning) {
      const t = reduceMotion.matches ? 1 : Math.min(1, (stamp - returning.start) / 660);
      const ease = 1 - (1 - t) ** 3;
      camera.position.lerpVectors(returning.position, basePosition, ease);
      look.lerpVectors(returning.look, baseLook, ease);
      if (t === 1) returning = null;
    }
    camera.lookAt(look);
    camera.updateMatrixWorld();

    for (const entry of ports) {
      hitPosition.copy(entry.anchor());
      projected.copy(hitPosition).project(camera);
      const x = (projected.x + 1) * width / 2;
      const y = (1 - projected.y) * height / 2;
      const show = visible && !approach && !returning && projected.z > -1 && projected.z < 1
        && x > 24 && x < width - 26 && y > 44 && y < height - 98;
      entry.label.hidden = !show;
      if (show) {
        entry.label.style.setProperty('--pin-x', x.toFixed(1) + 'px');
        entry.label.style.setProperty('--pin-y', y.toFixed(1) + 'px');
      }
    }
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (!visible || approach || event.button !== 0) return;
    gestures.set(event.pointerId, { x: event.clientX, y: event.clientY, moved: false });
    if (gestures.size > 1) gestures.forEach((gesture) => { gesture.moved = true; });
    select(null);
  });
  canvas.addEventListener('pointermove', (event) => {
    const gesture = gestures.get(event.pointerId);
    if (gesture && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 7) gesture.moved = true;
    if (!gestures.size && event.pointerType === 'mouse' && visible && !approach) select(pick(event));
  });
  canvas.addEventListener('pointerup', (event) => {
    const gesture = gestures.get(event.pointerId);
    gestures.delete(event.pointerId);
    if (!gesture || gesture.moved || !visible || approach) return;
    const entry = pick(event);
    if (entry) onEnter(entry.id);
  });
  for (const name of ['pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(name, (event) => gestures.delete(event.pointerId));
  }
  canvas.addEventListener('pointerleave', () => select(null));
  for (const entry of ports) {
    entry.label.addEventListener('pointerenter', () => select(entry));
    entry.label.addEventListener('pointerleave', () => select(null));
    entry.label.addEventListener('focus', () => select(entry));
    entry.label.addEventListener('blur', () => select(null));
  }

  return { focus, frame, setVisible, get active() { return visible; }, get focused() { return Boolean(approach); }, get hovering() { return Boolean(hovered); } };
}
