import {
  BoxGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshPhongMaterial,
  PerspectiveCamera,
  Scene,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
} from "three";

// Dimensions use the 440 × 956 pt Pro Max screen in the CIYES handoff.
function rounded(width: number, height: number, r: number) {
  const x = width / 2,
    y = height / 2;
  const shape = new Shape();
  shape.moveTo(-x + r, -y);
  shape.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  shape.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  shape.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  shape.absarc(-x + r, -y + r, r, Math.PI, 1.5 * Math.PI, false);
  shape.closePath();
  return shape;
}

export function showPhone(root: HTMLElement, image: HTMLImageElement) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 10, 5000);
  camera.position.z = 2490;
  const phone = new Group();
  scene.add(phone, new HemisphereLight(0xfffbf6, 0x8a93a2, 1.8));
  const key = new DirectionalLight(0xffffff, 2.6);
  key.position.set(-4, 6, 3);
  const rim = new DirectionalLight(0xd9efff, 2);
  rim.position.set(5, -2, -2);
  scene.add(key, rim);

  const titanium = new MeshPhongMaterial({
    color: 0x898988,
    specular: 0xffffff,
    shininess: 32,
  });
  const body = new Mesh(
    new ExtrudeGeometry(rounded(456, 972, 72), {
      depth: 36,
      bevelSegments: 7,
      bevelSize: 6,
      bevelThickness: 7,
    }),
    titanium,
  );
  body.position.z = -25;
  phone.add(body);
  const glass = new Mesh(
    new ExtrudeGeometry(rounded(458, 974, 73), {
      depth: 2,
      bevelSegments: 4,
      bevelSize: 2,
      bevelThickness: 2,
    }),
    new MeshPhongMaterial({ color: 0x09090a, specular: 0x555555 }),
  );
  glass.position.z = 18;
  phone.add(glass);
  for (const [side, y, h] of [
    [-1, 265, 38],
    [-1, 158, 72],
    [-1, 62, 72],
    [1, 112, 117],
    [1, -250, 86],
  ]) {
    const button = new Mesh(new BoxGeometry(6, h, 16), titanium);
    button.position.set(side * 235, y, -4);
    phone.add(button);
  }
  const texture = new Texture(image);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  texture.needsUpdate = true;
  const display = new ShapeGeometry(rounded(440, 956, 64), 24);
  const { position, uv } = display.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) / 440 + 0.5, position.getY(i) / 956 + 0.5);
  }
  const screen = new Mesh(display, new MeshBasicMaterial({ map: texture }));
  screen.position.z = 22.5;
  phone.add(screen);

  let frame = 0,
    visible = false,
    x = 0,
    y = 0,
    scroll = 0;
  const start = performance.now();
  let previous = start;
  function render(now: number) {
    const t = Math.max(0, (now - start) / 1000);
    const enter = Math.pow(1 - Math.min(1, t / 3.6), 3);
    const ease = 1 - Math.exp(-Math.min(60, now - previous) / 460);
    previous = now;
    const targetX = -0.045 + y * 0.17 + scroll * 0.2;
    const targetY = -0.24 + x * 0.32 + scroll * 0.38;
    const targetZ = -0.102 + x * 0.07 + scroll * 0.17;
    phone.rotation.x += (targetX - phone.rotation.x) * ease;
    phone.rotation.y += (targetY - phone.rotation.y) * ease;
    phone.rotation.z += (targetZ - phone.rotation.z) * ease;
    phone.position.y =
      -enter * 58 + Math.sin(t * 1.3) * 7 * Math.max(0, 1 - t / 5);
    renderer.render(scene, camera);
    frame = 0;
    if (
      t < 5 ||
      Math.abs(targetY - phone.rotation.y) +
        Math.abs(targetX - phone.rotation.x) >
        0.0004
    )
      request();
  }
  function request() {
    if (visible && !frame) frame = requestAnimationFrame(render);
  }
  function syncScroll() {
    if (!visible) return;
    scroll = Math.min(
      1,
      Math.max(0, -root.getBoundingClientRect().top / root.clientHeight),
    );
    request();
  }
  function move(e: PointerEvent) {
    if (e.pointerType === "touch") return;
    const box = root.getBoundingClientRect();
    x = (e.clientX - box.left) / box.width - 0.5;
    y = (e.clientY - box.top) / box.height - 0.5;
    request();
  }
  function reset() {
    x = y = 0;
    request();
  }
  const resize = new ResizeObserver(() => {
    const w = root.clientWidth,
      h = root.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    request();
  });
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncScroll();
  });
  phone.rotation.set(0.13, -1.16, -0.21);
  root.append(canvas);
  viewport.observe(root);
  resize.observe(root);
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerleave", reset);
  window.addEventListener("scroll", syncScroll, { passive: true });
  return () => {
    cancelAnimationFrame(frame);
    viewport.disconnect();
    resize.disconnect();
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerleave", reset);
    window.removeEventListener("scroll", syncScroll);
    canvas.remove();
    phone.children.forEach((child) => {
      if (child instanceof Mesh) {
        child.geometry.dispose();
        child.material.dispose();
      }
    });
    texture.dispose();
    renderer.dispose();
  };
}
