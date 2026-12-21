import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { KID_CREW } from "./kid-crew";

export function createTank(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-5, 5, 2.86, -2.86, 0.1, 50);
  camera.position.set(0, 5, 15);
  camera.lookAt(0, 1.87, 0);
  const sun = new T.DirectionalLight(0xfff4dc, 2.15);
  sun.position.set(-4, 8, 5);
  scene.add(sun, new T.HemisphereLight(0xfffffe, 0xffe6d5, 1.8));
  function part(
    parent: T.Object3D,
    geometry: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
  ) {
    const mesh = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({ color, flatShading: true, roughness: 0.78 }),
    );
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  const ball = (
    parent: T.Object3D,
    color: string,
    r: number,
    x: number,
    y: number,
    z: number,
  ) => part(parent, new T.DodecahedronGeometry(r), color, x, y, z);
  const tube = (
    parent: T.Object3D,
    color: string,
    rt: number,
    rb: number,
    h: number,
    x: number,
    y: number,
    z: number,
    n = 12,
  ) => part(parent, new T.CylinderGeometry(rt, rb, h, n), color, x, y, z);
  const ink = "#163548",
    slate = "#6a8490",
    cloud = "#e8f3f5";
  const base = tube(scene, "#c6d9bd", 4.46, 4.34, 0.19, 0, -0.1, 0, 24);
  base.scale.z = 0.53;
  tube(scene, "#b4cba4", 4.29, 4.31, 0.09, 0, -0.22, 0, 24).scale.z = 0.53;
  function shade(x: number, z: number, r: number) {
    const disk = tube(scene, "#94b196", r, r, 0.012, x, 0.006, z, 16);
    disk.scale.z = 0.69;
  }
  shade(0.2, 0, 1.64);
  for (const side of [-1, 1]) {
    for (const z of [-0.58, 0.58])
      tube(scene, slate, 0.1, 0.14, 0.52, side * 0.78, 0.26, z);
    for (let j = 0; j < 5; j++) {
      const x = side * (2.1 + j * 0.48),
        z = -0.93 + j * 0.14;
      ball(scene, j % 2 ? "#67975b" : "#90b458", 0.34, x, 0.17, z).scale.y =
        j % 2 ? 1.6 : 1;
    }
  }
  tube(scene, ink, 1.27, 1.23, 0.19, 0, 0.55, 0, 32);
  const glass = tube(scene, "#9dd8ea", 1.16, 1.16, 2.94, 0, 2.11, 0, 32);
  Object.assign(glass.material, {
    transparent: true,
    opacity: 0.25,
    depthWrite: false,
    roughness: 0.23,
  });
  const water = tube(scene, "#109fdb", 1.145, 1.145, 1, 0, 0, 0, 32);
  const surface = tube(scene, "#60dbf3", 1.15, 1.15, 0.045, 0, 0, 0, 32);
  for (let j = 1; j < 10; j++) {
    const w = j % 5 === 0 ? 0.42 : 0.22;
    part(
      scene,
      new T.BoxGeometry(w, 0.032, 0.035),
      ink,
      0,
      0.65 + j * 0.29,
      1.167,
    );
  }
  for (const a of [-1, 1]) {
    tube(scene, cloud, 0.042, 0.042, 3, a * 1.11, 2.08, 0.32);
    tube(scene, slate, 0.046, 0.046, 3, a * 1.16, 2.08, 0);
  }
  tube(scene, ink, 1.23, 1.23, 0.15, 0, 3.61, 0, 32);
  tube(scene, "#266859", 0.65, 1.25, 0.27, 0, 3.81, 0, 24);
  tube(scene, ink, 0.46, 0.46, 0.15, 0, 4, 0, 20);
  tube(scene, slate, 0.084, 0.084, 0.64, 0.76, 0.88, 1.06).rotation.x =
    Math.PI / 2;
  tube(scene, ink, 0.105, 0.105, 0.26, 0.76, 0.79, 1.37);
  tube(scene, "#ef7842", 0.155, 0.155, 0.085, 0.76, 1.05, 1.22);
  // Bevel the edges so the individual blocks stay readable on small screens.
  function block(
    parent: T.Object3D,
    color: string,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    radius = 0.035,
  ) {
    const mesh = part(
      parent,
      new RoundedBoxGeometry(w, h, d, 1, radius),
      color,
      x,
      y,
      z,
    );
    mesh.material.flatShading = false;
    return mesh;
  }

  const kids = [
    KID_CREW.amara,
    KID_CREW.junior,
    KID_CREW.nadia,
    KID_CREW.kofi,
  ].map((style, i) => {
    const kid = new T.Group();
    const side = i < 2 ? -1 : 1;
    const x = [-3.74, -2.04, 2.07, 3.74][i];
    const z = [0.04, 1.22, 1.22, 0.04][i];
    scene.add(kid);
    shade(x, z, 0.72);
    kid.position.set(x, 0, z);
    kid.rotation.y = -side * (i === 0 || i === 3 ? 0.29 : 0.1);
    kid.scale.setScalar([1.04, 0.87, 0.91, 1.07][i]);
    const { skin, top, bottom, hair } = style;
    const hairColor = "hairColor" in style ? style.hairColor : "#1c1514";
    for (const s of [-1, 1]) {
      block(kid, bottom, 0.39, 0.79, 0.48, s * 0.21, 0.55, 0);
      block(kid, cloud, 0.4, 0.23, 0.61, s * 0.21, 0.12, 0.055);
      block(kid, top, 0.4, 0.06, 0.49, s * 0.21, 0.26, 0);
    }
    block(kid, top, 0.85, 0.86, 0.5, 0, 1.35, 0);
    block(kid, skin, 0.34, 0.16, 0.34, 0, 1.8, 0);
    // A little water drop on each volunteer's tee.
    const drop = new T.Shape();
    drop.moveTo(0, 0.17);
    drop.bezierCurveTo(-0.06, 0.07, -0.25, -0.14, 0, -0.16);
    drop.bezierCurveTo(0.25, -0.14, 0.06, 0.07, 0, 0.17);
    part(kid, new T.ShapeGeometry(drop), cloud, 0, 1.37, 0.252);

    const head = new T.Group();
    kid.add(head);
    head.position.y = 2.18;
    head.rotation.x = -0.11;
    block(head, skin, 0.92, 0.81, 0.79, 0, 0, 0, 0.14);
    block(head, hairColor, 0.97, 0.3, 0.84, 0, 0.33, -0.05, 0.105);
    if (hair === "cap") {
      block(head, top, 1, 0.35, 0.9, 0, 0.39, 0, 0.12);
      block(head, top, 1.02, 0.075, 0.49, 0, 0.23, 0.48);
      block(head, style.accent, 0.18, 0.15, 0.035, 0, 0.395, 0.45);
    }
    if (hair === "afro") {
      block(head, hairColor, 1.1, 0.41, 0.96, 0, 0.425, -0.04, 0.15);
      block(head, hairColor, 0.64, 0.14, 0.65, 0, 0.595, -0.05, 0.06);
    }
    for (const s of [-1, 1]) {
      if (hair === "puffs") {
        block(
          head,
          hairColor,
          0.43,
          0.43,
          0.46,
          s * 0.43,
          0.53,
          -0.08,
          0.13,
        ).rotation.z = s * 0.29;
        block(head, style.accent, 0.12, 0.12, 0.12, s * 0.38, 0.37, 0.285);
      }
      if (hair === "braids") {
        block(head, hairColor, 0.16, 0.79, 0.32, s * 0.47, -0.06, 0.19);
        block(head, style.accent, 0.17, 0.115, 0.33, s * 0.47, -0.4, 0.19);
      }
      block(head, "#160f13", 0.082, 0.133, 0.034, s * 0.18, 0.015, 0.398);
    }
    part(
      head,
      new T.TorusGeometry(0.136, 0.022, 6, 18, 2.46),
      "#201316",
      0,
      -0.068,
      0.4,
    ).rotation.z = (3 * Math.PI - 2.46) / 2;
    const arms = [-1, 1].map((s) => {
      const joint = new T.Group();
      kid.add(joint);
      joint.position.set(s * 0.615, 1.605, 0);
      block(joint, top, 0.38, 0.405, 0.49, 0, -0.035, 0);
      block(joint, skin, 0.355, 0.54, 0.445, 0, -0.495, 0);
      block(joint, cloud, 0.364, 0.065, 0.45, 0, -0.55, 0);
      return joint;
    });
    return { kid, head, arms, side };
  });
  let celebration = 0;
  let lastTime = 0;
  function draw(level: number, time: number, cheer: boolean, still: boolean) {
    const h = level * 2.9;
    water.visible = surface.visible = h > 0;
    water.scale.y = Math.max(0.001, h);
    water.position.y = 0.65 + h / 2;
    surface.position.y = 0.65 + h;
    surface.rotation.z = still
      ? 0
      : Math.sin(time * 2) * Math.min(0.016, h / 3);
    const blend = still ? 1 : 1 - Math.exp(-10 * (time - lastTime));
    celebration += (Number(cheer) - celebration) * blend;
    lastTime = time;
    kids.forEach(({ kid, arms, head, side }, i) => {
      const phase = time * 3 + i * 1.7;
      head.rotation.z = still ? 0 : Math.sin(phase * 0.7) * 0.062;
      kid.position.y = still
        ? 0
        : celebration * 0.28 * Math.abs(Math.sin(phase * 1.8));
      arms.forEach((joint, j) => {
        const sign = j * 2 - 1;
        const lift = sign === -side && i % 3 === 0 ? 1 : celebration;
        const sway = still ? 0 : Math.sin(phase * 1.7);
        joint.rotation.x = -0.06 + lift * (-2.6 + 0.18 * sway);
        joint.rotation.z = sign * (0.045 + lift * (0.065 + 0.075 * sway));
      });
    });
    renderer.render(scene, camera);
  }
  return {
    draw,
    resize: () =>
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false),
    dispose() {
      scene.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          obj.geometry.dispose();
          obj.material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
