import * as T from "three";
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
  // Four little figures, each with a shoulder joint on either side.
  const kids = Object.values(KID_CREW)
    .slice(0, 4)
    .map((style, i) => {
      const kid = new T.Group(),
        side = i < 2 ? -1 : 1;
      const x = [-3.4, -1.95, 2.03, 3.45][i],
        z = [0.24, 1.08, 1.03, 0.17][i];
      scene.add(kid);
      shade(x, z, 0.62);
      kid.position.set(x, 0, z);
      kid.rotation.y = -side * 0.53;
      kid.scale.setScalar([1, 0.86, 0.91, 1.06][i]);
      const { skin, top, bottom, hair } = style;
      const hairColor = "hairColor" in style ? style.hairColor : "#1c1514";
      for (const s of [-1, 1]) {
        tube(kid, skin, 0.095, 0.083, 0.63, s * 0.17, 0.45, 0);
        ball(kid, cloud, 0.158, s * 0.17, 0.12, 0.05).scale.set(1, 0.74, 1.45);
      }
      tube(kid, bottom, 0.28, "skirt" in style ? 0.43 : 0.32, 0.39, 0, 0.75, 0);
      tube(kid, top, 0.32, 0.28, 0.59, 0, 1.19, 0);
      tube(kid, skin, 0.13, 0.12, 0.21, 0, 1.53, 0);
      const head = new T.Group();
      head.position.y = 1.91;
      kid.add(head);
      ball(head, skin, 0.48, 0, 0, 0).scale.set(1, 1.06, 0.95);
      ball(
        head,
        hairColor,
        hair === "afro" ? 0.56 : 0.5,
        0,
        0.19,
        -0.08,
      ).scale.y = hair === "afro" ? 0.95 : 0.75;
      if (hair === "cap") {
        tube(head, top, 0.32, 0.51, 0.25, 0, 0.31, 0);
        ball(head, top, 0.47, 0, 0.22, 0.28).scale.set(1, 0.12, 0.9);
      }
      for (const s of [-1, 1]) {
        if (hair === "puffs") ball(head, hairColor, 0.25, s * 0.4, 0.4, 0);
        if (hair === "braids")
          for (let j = 0; j < 4; j++)
            ball(
              head,
              j === 3 ? top : hairColor,
              0.11,
              s * 0.43,
              0.16 - j * 0.16,
              0.03,
            );
        ball(head, skin, 0.091, s * 0.44, 0, 0);
        ball(head, "#201613", 0.044, s * 0.15, -0.015, 0.411).scale.y = 1.3;
      }
      part(
        head,
        new T.TorusGeometry(0.094, 0.014, 5, 10, 2.24),
        "#412118",
        0,
        -0.08,
        0.404,
      ).rotation.z = 3.59;
      const arms = [-1, 1].map((s) => {
        const joint = new T.Group();
        kid.add(joint);
        joint.position.set(s * 0.31, 1.37, 0);
        tube(joint, top, 0.13, 0.12, 0.25, 0, -0.08, 0);
        tube(joint, skin, 0.09, 0.078, 0.41, 0, -0.39, 0);
        ball(joint, skin, 0.112, 0, -0.61, 0);
        return joint;
      });
      return { kid, head, arms, side };
    });
  function draw(level: number, time: number, cheer: boolean, still: boolean) {
    const h = level * 2.9;
    water.visible = surface.visible = h > 0;
    water.scale.y = Math.max(0.001, h);
    water.position.y = 0.65 + h / 2;
    surface.position.y = 0.65 + h;
    surface.rotation.z = still
      ? 0
      : Math.sin(time * 2) * Math.min(0.016, h / 3);
    kids.forEach(({ kid, arms, head, side }, i) => {
      const phase = time * 3 + i * 1.7;
      head.rotation.z = still ? 0 : Math.sin(phase * 0.7) * 0.062;
      kid.position.y =
        cheer && !still ? 0.28 * Math.abs(Math.sin(phase * 1.8)) : 0;
      arms.forEach((joint, j) => {
        const sign = j * 2 - 1;
        const wave = cheer || (sign === -side && i % 3 === 0);
        joint.rotation.z =
          sign *
          (wave ? 2.35 + (still ? 0 : 0.22 * Math.sin(phase * 1.7)) : 0.3);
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
