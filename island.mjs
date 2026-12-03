import { createHotspots } from './island-hotspots.mjs';

const get = (id) => document.getElementById(id);

export async function launchIsland(onEnter) {
  try {
    const THREE = await import('three');
    return start(THREE, onEnter);
  } catch (error) {
    console.warn('浮空岛渲染不可用', error.message);
    get('island-home').dataset.scene = 'unavailable';
    get('loader').textContent = '可以从空间导航进入作品集。';
    return null;
  }
}

function start(T, onEnter) {
  const TAU = 2 * Math.PI;
  const mix = T.MathUtils.lerp;
  const clamp = T.MathUtils.clamp;
  const smooth = (value) => value * value * (3 - 2 * value);
  const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const color = (hex) => new T.Color(hex);
  const fract = (x) => x - Math.floor(x);

  function random(seed) {
    let state = seed >>> 0;
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  const rand = random(27182);
  const pick = (items, r = rand) => items[Math.floor(r() * items.length)];
  const range = (a, b, r = rand) => mix(a, b, r());
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const grain = document.createElement('canvas');
  grain.width = grain.height = 96;
  const grainContext = grain.getContext('2d');
  const grainData = grainContext.createImageData(96, 96);
  for (let i = 0; i < grainData.data.length; i += 4) {
    const value = rand() < .5 ? 0 : 255;
    grainData.data.set([value, value, value, Math.floor(rand() * 120)], i);
  }
  grainContext.putImageData(grainData, 0, 0);
  document.querySelector('.grain').style.backgroundImage = 'url(' + grain.toDataURL() + ')';

  const scene = new T.Scene();
  scene.fog = new T.FogExp2('#dfa0a5', .011);
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.17;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.domElement.setAttribute('aria-label', '浮空岛场景。拖动旋转，滚轮或双指缩放。');
  get('world').append(renderer.domElement);

  const camera = new T.PerspectiveCamera(34, 1, .1, 145);
  const ambient = new T.HemisphereLight('#ffe3c9', '#77638c', 2.05);
  scene.add(ambient);
  const sun = new T.DirectionalLight('#ffe0b6', 2.55);
  sun.position.set(-9, 14, 9);
  sun.target.position.set(0, -.6, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: .5, far: 36 });
  sun.shadow.normalBias = .037;
  sun.shadow.bias = -.00018;
  sun.shadow.radius = 3;
  scene.add(sun, sun.target);
  const rim = new T.DirectionalLight('#f7c5e4', .92);
  rim.position.set(6, 6, -8);
  scene.add(rim);

  const flat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92, flatShading: true });
  const waterMaterial = new T.MeshStandardMaterial({
    vertexColors: true, roughness: .26, metalness: .05, flatShading: true, side: T.DoubleSide,
    emissive: '#123c44', emissiveIntensity: .32
  });
  const windows = new T.MeshStandardMaterial({ color: '#4d676b', roughness: .45, emissive: '#ff9f3f', emissiveIntensity: 0 });
  const stoneGlow = new T.MeshStandardMaterial({ color: '#87644e', emissive: '#ffc272', emissiveIntensity: 0 });
  const wood = ['#5c3836', '#734336', '#8d4d36', '#9c6542'];
  const leaves = ['#647a26', '#839229', '#9fa635', '#aab446', '#b7ba4c'];
  const pine = ['#31554d', '#3c6253', '#4b704f', '#557950', '#68864f'];
  const blossom = ['#c45c52', '#d4755a', '#e38c64', '#e8a277', '#ebad82'];

  class MeshBuilder {
    positions = [];
    colors = [];

    triangle(a, b, c, shade) {
      const paint = typeof shade === 'string' ? color(shade) : shade;
      this.positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
      this.colors.push(paint.r, paint.g, paint.b, paint.r, paint.g, paint.b, paint.r, paint.g, paint.b);
    }

    quad(a, b, c, d, shade) {
      this.triangle(a, b, c, shade);
      this.triangle(a, c, d, shade);
    }

    shape(geometry, position, size, rotation, shades, variation = .05, r = rand) {
      const vertices = geometry.attributes.position;
      const index = geometry.index;
      const count = index ? index.count : vertices.count;
      const tint = Array.isArray(shades) ? shades : [shades];
      const transform = new T.Matrix4().compose(position, rotation, size);
      const a = vec(), b = vec(), c = vec();
      const at = (point, i) => point.fromBufferAttribute(vertices, index ? index.getX(i) : i).applyMatrix4(transform);
      for (let i = 0; i < count; i += 3) {
        const shade = color(pick(tint, r)).multiplyScalar(range(1 - variation, 1 + variation, r));
        this.triangle(at(a, i), at(b, i + 1), at(c, i + 2), shade);
      }
    }

    mesh(parent, { material = flat, cast = true, receive = true } = {}) {
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3));
      geometry.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
      geometry.computeVertexNormals();
      const mesh = new T.Mesh(geometry, material);
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
      parent.add(mesh);
      return mesh;
    }
  }

  const cube = new T.BoxGeometry(1, 1, 1);
  const ico = new T.IcosahedronGeometry(1, 0);
  const roundedIco = new T.IcosahedronGeometry(1, 1);
  const pole = new T.CylinderGeometry(.67, 1, 1, 7);
  const sharpPole = new T.CylinderGeometry(.34, 1, 1, 6);
  const orientation = (x = 0, y = 0, z = 0) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z));
  const upright = orientation();
  const up = vec(0, 1, 0);
  const box = (batch, x, y, z, width, height, depth, shade, rotation = upright) =>
    batch.shape(cube, vec(x, y, z), vec(width, height, depth), rotation, shade);
  const gem = (batch, x, y, z, width, height, depth, shade, rotation = upright, fine = false, r = rand) =>
    batch.shape(fine ? roundedIco : ico, vec(x, y, z), vec(width, height, depth), rotation, shade, .06, r);

  function rod(batch, a, b, radius, shade, tapered = false) {
    const direction = b.clone().sub(a);
    const rotation = new T.Quaternion().setFromUnitVectors(up, direction.clone().normalize());
    batch.shape(tapered ? sharpPole : pole, a.clone().lerp(b, .5), vec(radius, direction.length(), radius), rotation, shade);
  }

  function beam(batch, a, b, width, depth, shade) {
    const direction = b.clone().sub(a);
    const rotation = new T.Quaternion().setFromUnitVectors(up, direction.clone().normalize());
    batch.shape(cube, a.clone().lerp(b, .5), vec(width, direction.length(), depth), rotation, shade);
  }

  const turf = new T.Group();
  const cliff = new T.Group();
  const seam = new T.Group();
  const bedrock = new T.Group();
  const layers = [turf, cliff, seam, bedrock];
  scene.add(...layers);
  const layerNames = ['草地与植被', '风化岩层', '板岩层', '基岩层'];
  const tags = layerNames.map((name) => {
    const tag = document.createElement('div');
    tag.className = 'layer';
    tag.hidden = true;
    const span = document.createElement('span');
    span.textContent = name;
    tag.append(span);
    get('layers').append(tag);
    return tag;
  });

  const sectors = 18;
  const land = [1.02, 1.04, 1.08, .96, 1.04, .98, .96, 1.07, .97, 1.05, 1.02, .93, 1.02, .94, 1.03, 1.04, .93, .97];
  const radiusX = 6.65, radiusZ = 4.65;
  const shoreSector = 2;
  const shoreAngle = shoreSector / sectors * TAU;
  const shore = vec(radiusX * land[shoreSector] * Math.cos(shoreAngle), 0, radiusZ * land[shoreSector] * Math.sin(shoreAngle));
  const out = vec(.77, 0, .64).normalize();
  const cross = vec(-out.z, 0, out.x);

  function terrainHeight(x, z) {
    const edge = Math.hypot(x / radiusX, z / radiusZ);
    const river = clamp(1 - Math.hypot((x - shore.x + .5) / 2.2, (z - shore.z + .38) / 1.45), 0, 1);
    return .18 + .105 * Math.sin(x * .69 - z * .28) + .085 * Math.cos(z * .92 + x * .36)
      + .23 * Math.pow(Math.min(1, edge), 2) - .43 * river;
  }

  function ring(scale, y, wiggle, shiftX = 0, shiftZ = 0, rotation = 0, ground = false) {
    return land.map((radius, i) => {
      const angle = i * TAU / sectors + rotation;
      const r = radius * scale;
      const x = Math.cos(angle) * radiusX * r + shiftX;
      const z = Math.sin(angle) * radiusZ * r + shiftZ;
      return vec(x, (ground ? terrainHeight(x, z) : y) + range(-wiggle, wiggle), z);
    });
  }

  const edge = ring(1, 0, .115, 0, 0, 0, true);
  const sod = ring(.968, -.54, .23, -.08, .06);
  sod.forEach((point, i) => { point.y -= .27 * Math.max(0, Math.sin(i * 2.34 + .56)); });
  const shelf = ring(.852, -2.03, .32, .02, .06, .035);
  const shaleMid = ring(.737, -3.04, .39, -.14, .18, -.012);
  const shaleBottom = ring(.627, -3.93, .31, -.34, .16, .048);
  const bottomRing = ring(.378, -5.27, .32, -.36, .20, .07);
  const tipRing = ring(.162, -6.18, .16, -.52, .20, -.021);

  const grassTop = ['#879532', '#919f34', '#9ba83b', '#839537', '#a0a637', '#778e37', '#a7af44', '#829133'];
  const grassSides = ['#5f7230', '#768034', '#87913a', '#546731', '#778f37', '#8c9139'];
  const upperRock = ['#7b5755', '#87605a', '#966b62', '#88605d', '#a77b68', '#705358', '#765359'];
  const slateRock = ['#5f4b57', '#705460', '#7e5b60', '#67525d', '#94675e', '#775459'];
  const deepRock = ['#53424d', '#69505b', '#77545b', '#815b5d', '#604b5a', '#896357'];

  function skin(batch, inner, outer, palette) {
    for (let i = 0; i < sectors; i++) {
      const next = (i + 1) % sectors;
      const a = inner[i], b = inner[next], c = outer[next], d = outer[i];
      const shadeA = color(pick(palette)).multiplyScalar(range(.87, 1.08));
      const shadeB = color(pick(palette)).multiplyScalar(range(.88, 1.08));
      batch.triangle(a, b, d, shadeA);
      batch.triangle(b, c, d, shadeB);
    }
  }

  function cap(batch, loop, center, palette, upFacing) {
    for (let i = 0; i < sectors; i++) {
      const next = (i + 1) % sectors;
      batch.triangle(center, loop[upFacing ? next : i], loop[upFacing ? i : next], pick(palette));
    }
  }

  const grass = new MeshBuilder();
  const inner = ring(.36, 0, .035, 0, 0, 0, true);
  const meadow = ring(.69, 0, .065, 0, 0, 0, true);
  cap(grass, inner, vec(0, terrainHeight(0, 0), 0), grassTop, true);
  skin(grass, inner, meadow, grassTop);
  skin(grass, meadow, edge, grassTop);
  skin(grass, edge, sod, grassSides);
  cap(grass, sod, vec(0, -.64, 0), grassSides, false);
  const groundShell = grass.mesh(turf);

  const upper = new MeshBuilder();
  skin(upper, sod, shelf, upperRock);
  for (const i of [0, 1, 3, 4, 5, 7, 9, 11, 13, 15, 17]) {
    const flank = sod[i].clone().lerp(shelf[i], .57);
    const direction = vec(flank.x, 0, flank.z).normalize();
    flank.addScaledVector(direction, -.15);
    const size = .66 + (i % 5) * .08;
    gem(upper, flank.x, flank.y, flank.z, size, size * 1.04, size * .80, pick(upperRock), orientation(.47, i * 1.7, -.35));
  }
  cap(upper, sod, vec(0, -.53, 0), upperRock, true);
  cap(upper, shelf, vec(0, -2.0, 0), upperRock, false);
  upper.mesh(cliff);

  const middle = new MeshBuilder();
  skin(middle, shelf, shaleMid, slateRock);
  skin(middle, shaleMid, shaleBottom, slateRock);
  for (const i of [0, 2, 4, 5, 7, 9, 12, 14, 16]) {
    const flank = shelf[i].clone().lerp(shaleMid[i], .76);
    const direction = vec(flank.x, 0, flank.z).normalize();
    flank.addScaledVector(direction, -.26);
    const size = .67 + (i % 4) * .07;
    gem(middle, flank.x, flank.y, flank.z, size, size * 1.04, size * .92, pick(slateRock), orientation(.63, i * 1.48, .44));
  }
  cap(middle, shelf, vec(0, -1.99, 0), slateRock, true);
  cap(middle, shaleBottom, vec(-.18, -3.93, .1), slateRock, false);
  middle.mesh(seam);

  const base = new MeshBuilder();
  skin(base, shaleBottom, bottomRing, deepRock);
  skin(base, bottomRing, tipRing, deepRock);
  cap(base, shaleBottom, vec(-.18, -3.89, .1), deepRock, true);
  cap(base, tipRing, vec(-.55, -6.47, .18), deepRock, false);
  base.mesh(bedrock);

  function groundAt(x, z) {
    const points = grass.positions;
    for (let i = 0; i < sectors * 5 * 9; i += 9) {
      const ax = points[i], az = points[i + 2];
      const bx = points[i + 3] - ax, bz = points[i + 5] - az;
      const cx = points[i + 6] - ax, cz = points[i + 8] - az;
      const divide = bx * cz - bz * cx;
      const u = ((x - ax) * cz - (z - az) * cx) / divide;
      const v = (bx * (z - az) - bz * (x - ax)) / divide;
      if (u >= -.0001 && v >= -.0001 && u + v <= 1.0001) {
        return points[i + 1] * (1 - u - v) + points[i + 4] * u + points[i + 7] * v;
      }
    }
    return terrainHeight(x, z);
  }

  const roots = [new MeshBuilder(), new MeshBuilder()];
  const rootColors = ['#493731', '#604136', '#77503e', '#8a5d3b'];
  for (const sector of [0, 1, 3, 4, 6, 7, 8, 11, 13, 15, 16, 17]) {
    const rim = sod[sector];
    const batch = sector % 4 === 0 ? roots[1] : roots[0];
    const source = sector % 4 === 0 ? shelf[sector] : rim;
    const length = range(1.4, 3.1);
    const radial = vec(rim.x, 0, rim.z).normalize();
    const tangent = vec(radial.z, 0, -radial.x);
    for (let branch = 0; branch < 2; branch++) {
      let last = source.clone().addScaledVector(tangent, branch * .23).addScaledVector(radial, -.02);
      const thickness = range(.055, .115);
      for (let j = 1; j <= 7; j++) {
        const t = j / 7;
        const next = source.clone()
          .addScaledVector(radial, .16 + Math.sin(t * 4.5) * .20 - .4 * t)
          .addScaledVector(tangent, branch * .23 + Math.sin(t * 9 + sector) * .17 + branch * t * .20);
        next.y -= (length - branch * .52) * t;
        rod(batch, last, next, thickness * (1 - .82 * t), rootColors, j === 7);
        if (j === 3 || j === 5) {
          const twig = next.clone().addScaledVector(tangent, (j === 3 ? 1 : -1) * range(.12, .34));
          twig.y -= range(.22, .50);
          rod(batch, next, twig, thickness * .39, rootColors, true);
          if (rand() > .35) gem(batch, twig.x, twig.y, twig.z, .12, .05, .08, leaves, orientation(.5, j, .4));
        }
        last = next;
      }
    }
  }
  roots[0].mesh(cliff);
  roots[1].mesh(seam);

  const cottage = new T.Group();
  cottage.position.set(-1.30, groundAt(-1.30, -.55) + .06, -.55);
  cottage.rotation.y = -.05;
  turf.add(cottage);

  const house = new MeshBuilder();
  const glass = new MeshBuilder();
  const roof = new MeshBuilder();
  const plaster = ['#edd4ac', '#e7c49e', '#e6c9a8', '#f0d8b5'];
  const foundation = ['#827773', '#9b8a7d', '#a09486', '#aa9e90'];
  const tile = ['#a24f45', '#b85b48', '#a94e43', '#c26a52', '#a75348', '#ba604d', '#a15046'];
  const timberFrame = '#76503b';

  function windowAt(batch, pane, x, y, z, width, height, yaw = 0) {
    const rotation = orientation(0, yaw, 0);
    const localBox = (target, dx, dy, dz, w, h, d, shade) =>
      box(target, x + dx * Math.cos(yaw) + dz * Math.sin(yaw), y + dy,
        z - dx * Math.sin(yaw) + dz * Math.cos(yaw), w, h, d, shade, rotation);
    localBox(batch, 0, 0, 0, width + .10, height + .10, .10, '#754832');
    localBox(pane, 0, 0, .057, width - .085, height - .086, .033, '#ffffff');
    for (const side of [-1, 1]) {
      localBox(batch, side * width / 2, 0, .09, .07, height + .09, .068, '#ae784a');
      localBox(batch, 0, side * height / 2, .09, width + .11, .07, .07, '#9b6344');
    }
    localBox(batch, 0, 0, .086, .038, height, .052, '#a86c47');
    localBox(batch, 0, 0, .086, width, .037, .053, '#a86c47');
    localBox(batch, 0, -height / 2 - .074, .104, width + .21, .087, .22, '#a9744a');
  }

  box(house, 0, .04, 0, 3.45, .41, 2.37, foundation);
  box(house, 0, 1.09, 0, 3.28, 1.87, 2.16, plaster);
  for (const side of [-1, 1]) {
    const x = side * 1.64;
    const front = vec(x, 2.0, 1.08), peak = vec(x, 3.23, 0), back = vec(x, 2.0, -1.08);
    house.triangle(front, peak, back, color('#e7c5a1'));
    house.triangle(back, peak, front, color('#e7c5a1'));
    beam(house, front, peak, .14, .16, wood[1]);
    beam(house, back, peak, .14, .16, wood[1]);
    box(house, x, 2.09, 0, .14, .13, 2.23, wood[0]);
    box(house, x, 2.47, 0, .105, .88, .13, wood[1]);
    for (const z of [-1.08, 1.08]) box(house, x, 1.10, z, .14, 1.86, .15, wood[1]);
    for (let col = 0; col < 6; col++) {
      const z = (col - 2.5) * .37;
      box(house, x + side * .035, .15 + rand() * .06, z, .19, range(.18, .27), .36, pick(foundation));
    }
    windowAt(house, glass, x, 1.20, -.31, .57, .72, side * Math.PI / 2);
    windowAt(house, glass, x, 2.50, .15, .31, .40, side * Math.PI / 2);
  }
  for (const side of [-1, 1]) {
    const z = side * 1.085;
    box(house, 0, 1.98, z, 3.40, .16, .13, wood[1]);
    box(house, 0, .37, z, 3.36, .14, .13, wood[1]);
    for (const x of [-.37, 1.25]) box(house, x, 1.17, z, .105, 1.58, .105, wood[2]);
    for (let col = 0; col < 9; col++) {
      box(house, (col - 4) * .38, .13 + rand() * .06, z + side * .08, .37, range(.17, .24), .17, pick(foundation));
    }
  }

  const slope = Math.atan2(1.25, 1.42);
  for (const side of [-1, 1]) {
    const tilt = orientation(side * slope, 0, 0);
    box(roof, 0, 2.63, side * .69, 3.80, .12, 1.94, tile[0], tilt);
    for (let row = 0; row < 8; row++) {
      const along = (row + .39) / 8;
      const z = side * (1.44 - 1.41 * along);
      const y = 2.02 + along * 1.25;
      for (let col = 0; col < 12; col++) {
        const x = -1.77 + col * .312 + (row % 2 ? -.071 : .036);
        box(roof, x, y + range(-.014, .018), z, range(.272, .317), .083, range(.229, .262), pick(tile), tilt);
      }
    }
    for (const x of [-1.90, 1.90]) {
      beam(roof, vec(x, 2.00, side * 1.48), vec(x, 3.36, 0), .13, .16, '#844436');
    }
    box(roof, 0, 1.98, side * 1.43, 3.82, .12, .11, '#6d4136');
  }
  for (let i = 0; i < 13; i++) box(roof, (i - 6) * .293, 3.31, 0, .30, .122, .196, pick(tile));

  const doorX = .44;
  const doorBottom = .32;
  const doorSpring = 1.17;
  const doorRadius = .39;
  const doorZ = 1.16;
  box(house, doorX, (doorBottom + doorSpring) / 2, doorZ - .02, .94, doorSpring - doorBottom, .085, '#6b4432');
  for (let i = 0; i < 8; i++) {
    const offset = (i - 3.5) * .097;
    const height = doorSpring + Math.sqrt(doorRadius ** 2 - offset ** 2) - doorBottom;
    box(house, doorX + offset, doorBottom + height / 2, doorZ + .022, .091, height, .077,
      pick(['#a97148', '#9e6944', '#a76f4d', '#b78150']));
  }
  for (const side of [-1, 1]) {
    box(house, doorX + side * .441, .75, doorZ + .037, .092, .9, .126, '#7e5038');
    rod(house, vec(doorX + side * .442, 1.16, doorZ + .029), vec(doorX + side * .442, 1.30, doorZ + .029), .047, timberFrame);
  }
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 10, b = (i + 1) * Math.PI / 10;
    const arc = (theta) => vec(doorX + Math.cos(theta) * .439, doorSpring + Math.sin(theta) * .437, doorZ + .036);
    beam(house, arc(a), arc(b), .085, .10, pick(wood));
  }
  gem(house, .65, .94, 1.234, .056, .053, .034, '#d7a857');
  windowAt(house, glass, -.94, 1.19, 1.09, .63, .68);
  windowAt(house, glass, 1.28, 1.24, 1.09, .35, .51);
  windowAt(house, glass, -.76, 1.23, -1.09, .65, .60, Math.PI);
  windowAt(house, glass, .85, 1.22, -1.09, .57, .60, Math.PI);
  box(house, doorX, .27, 1.30, 1.07, .16, .49, '#b3aa8c');
  box(house, doorX, .13, 1.55, 1.16, .15, .39, '#aea48a');
  box(house, -.94, .69, 1.25, .78, .14, .20, '#92563c');
  for (let i = 0; i < 15; i++) {
    const x = -.94 + range(-.33, .33);
    const y = range(.77, .87);
    const z = range(1.19, 1.31);
    gem(house, x, y, z, .053, .05, .050, pick([...blossom, '#f1cb86', '#8a983b']));
  }

  // A little gabled dormer interrupts the front roof.
  const dormerX = .88;
  box(house, dormerX, 2.66, .70, .96, .60, .58, plaster);
  house.triangle(vec(.37, 2.96, 1.00), vec(1.39, 2.96, 1.00), vec(.88, 3.48, 1.00), color('#eac59f'));
  windowAt(house, glass, dormerX, 2.82, 1.003, .36, .47);
  for (const side of [-1, 1]) {
    const x = dormerX + side * .34;
    box(roof, x, 3.18, .65, .74, .095, .82, pick(tile), orientation(0, 0, -side * .77));
    beam(roof, vec(dormerX + side * .61, 2.91, 1.09), vec(dormerX, 3.52, 1.09), .11, .105, '#884838');
  }

  const chimneyX = -.83, chimneyZ = -.22;
  for (let row = 0; row < 6; row++) {
    box(house, chimneyX, 2.88 + row * .144, chimneyZ, .47, .145, .45, pick(['#d4a579', '#dfb28b', '#d1a184']));
    for (const side of [-1, 1]) {
      box(house, chimneyX + (row % 2 - .5) * side * .24, 2.88 + row * .144, chimneyZ + side * .227, .026, .13, .012, '#bc8d70');
    }
  }
  box(house, chimneyX, 3.69, chimneyZ, .58, .14, .54, '#bc8a66');
  box(house, chimneyX, 3.77, chimneyZ, .36, .026, .34, '#473631');

  const lantern = new MeshBuilder();
  box(house, -.08, 1.62, 1.18, .038, .045, .21, '#554239');
  box(house, -.08, 1.47, 1.27, .151, .055, .152, '#664a39');
  box(house, -.08, 1.28, 1.27, .12, .04, .12, '#664a39');
  box(lantern, -.08, 1.37, 1.27, .087, .15, .086, '#ffffff');

  // Side shelter, a stack of cut wood and a pair of rain barrels.
  box(roof, -2.02, 1.46, .25, .98, .11, 1.43, '#a55845', orientation(0, 0, .27));
  for (const z of [-.39, .85]) box(house, -2.38, .62, z, .105, 1.31, .12, wood[1]);
  for (let i = 0; i < 10; i++) {
    const x = -2.19 + (i % 3) * .19;
    const y = .19 + Math.floor(i / 3) * .16;
    rod(house, vec(x, y, .44), vec(x, y, .86), .087, wood[1]);
    rod(house, vec(x, y, .858), vec(x, y, .88), .067, '#ca9761');
  }
  for (const [x, z] of [[1.56, 1.44], [1.86, 1.26]]) {
    rod(house, vec(x, .14, z), vec(x, .56, z), .20, '#ab7448');
    for (const y of [.22, .44]) rod(house, vec(x, y, z), vec(x, y + .034, z), .181, '#60524b');
  }

  house.mesh(cottage);
  roof.mesh(cottage);
  glass.mesh(cottage, { material: windows, cast: false });
  lantern.mesh(cottage, { material: stoneGlow, cast: false });
  const porchLight = new T.PointLight('#ffb35c', 0, 4.1, 2);
  porchLight.position.set(.0, 1.38, 1.66);
  cottage.add(porchLight);

  const mill = new T.Group();
  mill.position.set(-4.55, groundAt(-4.55, -1.78), -1.78);
  mill.rotation.y = .20;
  turf.add(mill);
  const tower = new MeshBuilder();
  const towerGlass = new MeshBuilder();
  const towerStone = ['#d7bda2', '#e3c8a6', '#e8ccae', '#cbb39d'];
  const towerGeometry = new T.CylinderGeometry(.66, .89, 3.42, 11);
  tower.shape(towerGeometry, vec(0, 1.73, 0), vec(1, 1, 1), upright, '#e1c5a4', .075);
  tower.shape(new T.CylinderGeometry(.98, 1.13, .34, 11), vec(0, .10, 0), vec(1, 1, 1), upright, foundation);
  tower.shape(new T.CylinderGeometry(.75, .83, .14, 11), vec(0, 3.45, 0), vec(1, 1, 1), upright, '#91644e');
  for (let i = 0; i < 38; i++) {
    const y = range(.20, 3.37);
    const spin = range(0, TAU);
    const r = mix(.865, .637, y / 3.42);
    box(tower, Math.sin(spin) * r, y, Math.cos(spin) * r, range(.12, .24), range(.075, .14), .081, pick(towerStone), orientation(0, spin, 0));
  }
  windowAt(tower, towerGlass, 0, 1.20, .82, .29, .47);
  windowAt(tower, towerGlass, 0, 2.19, .75, .31, .43);
  windowAt(tower, towerGlass, -.74, 1.72, .06, .26, .39, -Math.PI / 2);
  const millHat = new T.CylinderGeometry(.10, .98, .87, 11, 2);
  tower.shape(millHat, vec(0, 3.94, 0), vec(1, 1, 1), upright, '#a45245', .13);
  for (const [radius, y] of [[.88, 3.60], [.68, 3.78], [.49, 3.97], [.30, 4.15]]) {
    tower.shape(new T.CylinderGeometry(radius * .95, radius, .052, 11), vec(0, y, 0), vec(1, 1, 1), upright, '#984b3d', .1);
  }
  gem(tower, 0, 4.43, 0, .107, .15, .106, '#9e633e');
  rod(tower, vec(0, 3.38, .59), vec(0, 3.38, 1.20), .13, wood);
  tower.mesh(mill);
  towerGlass.mesh(mill, { material: windows, cast: false });

  const rotor = new T.Group();
  rotor.position.set(0, 3.38, 1.18);
  mill.add(rotor);
  const blades = new MeshBuilder();
  for (let i = 0; i < 4; i++) {
    const spin = i * Math.PI / 2;
    const point = (x, y, z = 0) => vec(x * Math.cos(spin) - y * Math.sin(spin), x * Math.sin(spin) + y * Math.cos(spin), z);
    const outer = 2.17;
    beam(blades, point(-.01, .07), point(-.01, outer), .078, .09, '#ba844b');
    beam(blades, point(.49, .64), point(.49, outer), .064, .074, '#c09156');
    beam(blades, point(.005, .60), point(.49, .64), .062, .070, '#d5a868');
    for (let rung = 0; rung < 8; rung++) {
      const h = .69 + rung * .204;
      beam(blades, point(.015, h), point(.49, h + .018), .047, .064, pick(['#cc9555', '#deb071', '#bb854d']));
    }
    beam(blades, point(.25, .62), point(.25, outer), .039, .055, '#c79052');
  }
  rod(blades, vec(0, 0, -.11), vec(0, 0, .15), .20, '#926647');
  gem(blades, 0, 0, .16, .129, .13, .075, '#d1a063');
  blades.mesh(rotor);

  const stream = new MeshBuilder();
  const aqua = ['#54c6bd', '#64c9c2', '#70d8ca', '#58b5b6', '#88e0d0', '#78d2c9'];
  const streamPoints = [];
  const streamWidths = [.16, .62, .80, .61, .46, .53, .68, .68, .69];
  for (let i = 0; i < streamWidths.length; i++) {
    const t = i / (streamWidths.length - 1);
    const p = shore.clone().addScaledVector(out, (t - 1) * 3.04 + .23)
      .addScaledVector(cross, Math.sin(t * Math.PI * 2.4) * .21 * (1 - t));
    const left = p.clone().addScaledVector(cross, streamWidths[i]);
    const right = p.clone().addScaledVector(cross, -streamWidths[i]);
    p.y = Math.max(groundAt(p.x, p.z), groundAt(left.x, left.z), groundAt(right.x, right.z)) + .046;
    if (i === streamWidths.length - 1) p.y = edge[shoreSector].y + .07;
    left.y = right.y = p.y;
    streamPoints.push({ p, left, right });
  }
  for (let i = 0; i < streamPoints.length - 1; i++) {
    const a = streamPoints[i], b = streamPoints[i + 1];
    stream.triangle(a.left, a.p, b.left, pick(aqua));
    stream.triangle(a.p, b.p, b.left, pick(aqua));
    stream.triangle(a.p, a.right, b.right, pick(aqua));
    stream.triangle(a.p, b.right, b.p, pick(aqua));
  }
  const river = stream.mesh(turf, { material: waterMaterial, cast: false });
  const waterEnd = streamPoints.at(-1).p;
  const fallRiver = new MeshBuilder();
  const fallPalette = ['#50b4bb', '#72d8d0', '#4db2bb', '#69c9c6', '#8ce5d8', '#a6efdf'];
  const fallStations = [
    [0, 0, .69], [.12, -.19, .68], [.15, -.72, .65], [.23, -1.62, .61],
    [.37, -1.88, .66], [.62, -2.08, .73], [.73, -2.34, .70],
    [.79, -3.39, .65], [1.0, -4.51, .65], [1.15, -5.36, .83]
  ];
  function fallVertex(station, column, side = 0) {
    const [forward, y, width] = fallStations[station];
    const frac = column / 8 * 2 - 1;
    const p = waterEnd.clone().addScaledVector(out, forward + .11 * (1 - frac * frac) * Math.min(1, station) + side)
      .addScaledVector(cross, frac * width);
    p.y += y * .80;
    return p;
  }
  for (let row = 0; row < fallStations.length - 1; row++) {
    for (let col = 0; col < 8; col++) {
      fallRiver.triangle(fallVertex(row, col), fallVertex(row + 1, col), fallVertex(row, col + 1), pick(fallPalette));
      fallRiver.triangle(fallVertex(row, col + 1), fallVertex(row + 1, col), fallVertex(row + 1, col + 1), pick(fallPalette));
    }
    for (const col of [0, 8]) {
      fallRiver.quad(fallVertex(row, col), fallVertex(row + 1, col), fallVertex(row + 1, col, -.17), fallVertex(row, col, -.17), '#479fac');
    }
  }

  const fallTime = { value: 0 };
  const fallMaterial = waterMaterial.clone();
  fallMaterial.transparent = true;
  fallMaterial.depthWrite = false;
  fallMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.flowTime = fallTime;
    shader.vertexShader = 'varying vec3 vWaterPoint;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvWaterPoint = position;'
    );
    shader.fragmentShader = 'varying vec3 vWaterPoint;\nuniform float flowTime;\n' + shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      float across = dot(vWaterPoint.xz, vec2(${cross.x.toFixed(5)}, ${cross.z.toFixed(5)}));
      float line = pow(0.5 + 0.5 * sin(across * 57.0 + sin(vWaterPoint.y * 3.2 + flowTime * 3.4)), 8.0);
      float fleck = pow(0.5 + 0.5 * sin(vWaterPoint.y * 16.0 + flowTime * 39.0 + across * 23.0), 7.0);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.65, 0.95, 0.87), line * (0.12 + fleck * 0.33));
      diffuseColor.a *= smoothstep(-4.08, -3.32, vWaterPoint.y) * (0.83 + line * 0.12);`
    );
  };
  const waterfall = fallRiver.mesh(turf, { material: fallMaterial, cast: false });
  waterfall.renderOrder = 2;

  const landscape = new MeshBuilder();
  const sand = ['#c5a06e', '#ceb07b', '#c3a575', '#d4b583', '#b79765'];
  const trail = new T.CatmullRomCurve3([
    vec(-.89, 0, 1.05), vec(-.49, 0, 1.62), vec(-.41, 0, 2.19),
    vec(-.98, 0, 2.84), vec(-2.14, 0, 3.23), vec(-3.13, 0, 3.14)
  ]);
  let lastBank;
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const pos = trail.getPoint(t);
    const tangent = trail.getTangent(t);
    const side = vec(-tangent.z, 0, tangent.x);
    const width = .33 + Math.sin(t * 5) * .10;
    const a = pos.clone().addScaledVector(side, width * range(.87, 1.18));
    const b = pos.clone().addScaledVector(side, -width * range(.87, 1.18));
    for (const point of [a, b, pos]) point.y = groundAt(point.x, point.z) + .024;
    if (lastBank) {
      const [left, center, right] = lastBank;
      landscape.quad(left, a, pos, center, pick(sand));
      landscape.quad(center, pos, b, right, pick(sand));
    }
    lastBank = [a, pos, b];
  }
  const stone = ['#736d64', '#8c8275', '#9a8c81', '#84796d'];
  const moss = ['#768831', '#8e9b3d', '#9ea53f', '#a2ad49'];
  const stones = [
    [-5.26, 1.32, .80], [-5.64, 1.80, .44], [-3.48, 3.11, .48], [-3.7, 3.40, .26],
    [-2.19, 3.65, .25], [.55, 2.55, .34], [.90, 2.72, .25], [1.60, 3.46, .31],
    [2.59, 2.62, .41], [3.19, 2.68, .24], [3.35, .58, .32], [3.78, .75, .22],
    [3.97, 1.08, .30], [4.48, 1.49, .31], [5.67, -.40, .52], [2.57, -3.64, .47],
    [-4.65, -2.24, .35], [-4.12, -2.68, .39], [4.84, 2.90, .26]
  ];
  for (const [x, z, scale] of stones) {
    const y = groundAt(x, z);
    const rotation = orientation(range(-.3, .3), range(0, TAU), range(-.3, .3));
    gem(landscape, x, y + scale * .23, z, scale, scale * .61, scale * .79, stone, rotation);
    if (scale > .28) gem(landscape, x - .02, y + scale * .51, z - .015, scale * .80, scale * .37, scale * .58, moss, rotation);
  }

  const fence = new MeshBuilder();
  for (const posts of [
    [[-4.33, 1.98], [-3.67, 2.21], [-2.99, 2.05], [-2.34, 1.94]],
    [[3.55, -2.64], [4.22, -2.36], [4.90, -2.06], [5.33, -1.68]],
    [[-3.55, -3.04], [-2.83, -3.36], [-2.00, -3.48]]
  ]) {
    let last;
    for (const [x, z] of posts) {
      const y = groundAt(x, z);
      box(fence, x, y + .29, z, .108, .65, .109, pick(wood), orientation(0, .2, range(-.06, .06)));
      gem(fence, x, y + .62, z, .082, .08, .075, '#bc8859');
      const place = vec(x, y, z);
      if (last) for (const height of [.23, .46]) {
        const lift = vec(0, height, 0);
        beam(fence, last.clone().add(lift), place.clone().add(lift), .075, .074, pick(wood.slice(1)));
      }
      last = place;
    }
  }
  fence.mesh(turf);

  const garden = new MeshBuilder();
  const turfGreen = ['#698439', '#8f9e41', '#a7af52', '#799043', '#96a344', '#73853a'];
  const bushes = [
    [-3.54, .92, .27], [-.58, -2.03, .37], [.73, -.97, .29], [-5.26, .33, .34],
    [2.38, -3.28, .38], [4.07, -2.22, .34], [4.95, .89, .28], [5.6, -.61, .29]
  ];
  for (const [x, z, r] of bushes) {
    for (let i = 0; i < 4; i++) {
      const theta = i * TAU / 4;
      const px = x + Math.cos(theta) * r * .56;
      const pz = z + Math.sin(theta) * r * .56;
      gem(garden, px, groundAt(px, pz) + r * .31, pz, r * .84, r * .82, r * .91, moss, orientation(.18, theta, .25));
    }
  }

  for (let i = 0; i < 395; i++) {
    const x = range(-6.42, 6.42), z = range(-4.4, 4.4);
    if (Math.hypot(x / radiusX, z / radiusZ) > .92 ||
        (x > -3.71 && x < .49 && z > -1.92 && z < .83) ||
        Math.hypot(x + 4.55, z + 1.78) < 1.07 ||
        (x > 2.2 && z > .64 && z < .66 * x + .45 && z > .66 * x - 1.05) ||
        (z > 1 && z < 3.65 && x > -3.4 && x < .10 && Math.abs(x + Math.max(0, z - 1.85) * 1.66) < .50)) continue;
    const y = groundAt(x, z) - .014;
    for (let leaf = 0; leaf < 3; leaf++) {
      const theta = range(0, TAU);
      const height = range(.10, .29);
      const dx = Math.cos(theta) * .045, dz = Math.sin(theta) * .045;
      const a = vec(x - dx, y, z - dz), b = vec(x + dx, y, z + dz);
      const tip = vec(x + dz * 1.70, y + height, z - dx * 1.7);
      const shade = pick(turfGreen);
      garden.triangle(a, b, tip, shade);
      garden.triangle(b, a, tip, shade);
    }
  }

  const patches = [
    [-4.78, 1.86, .46], [-3.42, 2.65, .42], [-2.19, 2.52, .38], [-2.67, 3.55, .46],
    [-.86, 2.30, .37], [.85, 3.30, .40], [1.69, 1.44, .42], [2.29, 2.16, .34], [4.08, .71, .42],
    [4.76, -.36, .40], [2.52, -2.64, .43], [-5.37, -.37, .35], [-1.95, -2.88, .46]
  ];
  for (const [x, z, r] of patches) {
    const petals = pick(['#f3dac9', '#f3ead1', '#e5a3b1', '#dd859e', '#efc587']);
    for (let i = 0; i < 6; i++) {
      const theta = range(0, TAU);
      const distance = r * Math.sqrt(rand());
      const px = x + Math.cos(theta) * distance;
      const pz = z + Math.sin(theta) * distance;
      const y = groundAt(px, pz);
      const stem = range(.11, .29);
      const top = vec(px + .05, y + stem, pz);
      rod(garden, vec(px, y, pz), top, .013, '#77843a');
      for (let petal = 0; petal < 5; petal++) {
        const angle = petal * TAU / 5;
        const dx = Math.cos(angle), dz = Math.sin(angle);
        garden.triangle(top, vec(top.x + dx * .071 - dz * .026, top.y + .025, top.z + dz * .071 + dx * .026),
          vec(top.x + dx * .071 + dz * .026, top.y + .024, top.z + dz * .071 - dx * .026), petals);
      }
      gem(garden, top.x, top.y + .012, top.z, .028, .022, .028, '#e9ac53');
    }
  }
  landscape.mesh(turf);
  garden.mesh(turf, { cast: false });

  const trees = [];
  const treeBark = ['#654634', '#805338', '#8a5a3b', '#97623c'];
  const seedLocations = [];
  function makeTree(x, z, species, size, plantedAt = -100) {
    const pivot = new T.Group();
    pivot.position.set(x, groundAt(x, z) - .018, z);
    pivot.rotation.y = range(-.6, .6);
    turf.add(pivot);
    const batch = new MeshBuilder();
    if (species === 'pine') {
      const sides = 9;
      rod(batch, vec(), vec(0, 3.47, 0), .16, treeBark);
      for (let tier = 0; tier < 4; tier++) {
        const width = 1.09 - tier * .20;
        const low = .94 + tier * .62;
        const high = low + 1.22 - tier * .055;
        const peak = vec(.08 * tier, high, 0);
        const skirt = Array.from({ length: sides }, (_, i) => {
          const a = i / sides * TAU + tier * .34;
          const w = width * range(.87, 1.09);
          return vec(Math.cos(a) * w, low + range(-.09, .10), Math.sin(a) * w);
        });
        for (let i = 0; i < sides; i++) {
          const next = (i + 1) % sides;
          const a = skirt[i], b = skirt[next];
          const fold = a.clone().lerp(b, .5).multiply(vec(.72, 1, .72));
          fold.y += .23;
          batch.triangle(a, peak, fold, pick(pine));
          batch.triangle(fold, peak, b, pick(pine));
          batch.triangle(a, fold, b, pick(pine));
          batch.triangle(vec(0, low + .12, 0), a, b, pine[0]);
        }
      }
    } else {
      const palette = species === 'coral' ? blossom : leaves;
      rod(batch, vec(), vec(.04, .77, -.05), .23, treeBark);
      rod(batch, vec(.04, .68, -.05), vec(-.13, 1.51, .04), .19, treeBark);
      rod(batch, vec(-.13, 1.43, .04), vec(-.29, 2.33, .02), .143, treeBark, true);
      for (let i = 0; i < 6; i++) {
        const angle = i * TAU / 6 + rand() * .36;
        const width = range(.69, 1.01);
        const b = vec(Math.cos(angle) * width, range(1.95, 2.72), Math.sin(angle) * width);
        const elbow = b.clone().multiply(vec(.62, .83, .62));
        rod(batch, vec(-.06, range(1.11, 1.40), 0), elbow, .115, treeBark);
        rod(batch, elbow, b, .09, treeBark, true);
        for (let leaf = 0; leaf < 2; leaf++) {
          gem(batch, b.x + range(-.26, .26), b.y + range(.25, .54), b.z + range(-.24, .24),
            range(.55, .91), range(.37, .64), range(.48, .80), palette, orientation(.23 * leaf, angle, .11), leaf === 0);
        }
      }
      gem(batch, -.22, 3.15, .025, 1.04, .66, .88, palette, orientation(.23, .6, .22), true);
      for (let i = 0; i < 5; i++) {
        const a = i * TAU / 5;
        rod(batch, vec(0, .23, 0), vec(Math.cos(a) * .42, .016, Math.sin(a) * .42), .082, treeBark, true);
      }
    }
    batch.mesh(pivot);
    pivot.scale.setScalar(plantedAt >= 0 ? .02 : size);
    const tree = { pivot, size, phase: range(0, TAU), plantedAt };
    trees.push(tree);
    seedLocations.push({ x, z });
    return tree;
  }

  const storyTree = makeTree(3.23, -.89, 'broad', 1.16).pivot;
  makeTree(1.30, -2.64, 'pine', 1.21);
  makeTree(-5.55, .19, 'pine', .68);
  makeTree(5.37, -1.14, 'coral', .64);
  makeTree(2.31, -3.68, 'pine', .62);
  makeTree(-2.60, -3.15, 'pine', .62);
  makeTree(5.33, -2.04, 'pine', .47);

  function plant(time) {
    let spot = null, bestScore = -Infinity;
    for (let i = 0; i < 130; i++) {
      const x = range(-5.98, 5.98), z = range(-4.02, 4.02);
      if (Math.hypot(x / radiusX, z / radiusZ) > .88 ||
          (x > -3.91 && x < .86 && z > -1.96 && z < 1.17) ||
          Math.hypot(x + 4.55, z + 1.78) < 1.25 ||
          (x > 1.72 && z > .52 && z > .68 * x - 1.20 && z < .68 * x + .85) ||
          (z > 1 && z < 3.75 && x > -3.4 && x < .16 && Math.abs(x + Math.max(0, z - 1.85) * 1.66) < .62)) continue;
      let clearance = 3;
      for (const other of seedLocations) clearance = Math.min(clearance, Math.hypot(x - other.x, z - other.z));
      const score = clearance + rand() * .65 + (z > .8 ? .14 : 0);
      if (score > bestScore) {
        bestScore = score;
        spot = { x, z, clearance };
      }
    }
    if (!spot) spot = { x: range(.77, 1.2), z: range(2.6, 3.3), clearance: .5 };
    const size = clamp(spot.clearance * .46, .33, .84) * range(.86, 1.12);
    return makeTree(spot.x, spot.z, pick(['broad', 'pine', 'coral']), size, time);
  }

  function particleCloud(count, parent, kind = 0, additive = false) {
    const geometry = new T.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const radii = new Float32Array(count);
    const alpha = new Float32Array(count);
    for (const [name, data, stride] of [['position', positions, 3], ['radius', radii, 1], ['alpha', alpha, 1]]) {
      geometry.setAttribute(name, new T.BufferAttribute(data, stride).setUsage(T.DynamicDrawUsage));
    }
    const material = new T.ShaderMaterial({
      uniforms: { viewport: { value: 900 }, tint: { value: color('#fff1de') }, strength: { value: 1 }, kind: { value: kind } },
      vertexShader: `
        attribute float radius;
        attribute float alpha;
        uniform float viewport;
        varying float vAlpha;
        void main() {
          vec4 eye = modelViewMatrix * vec4(position, 1.0);
          vAlpha = alpha;
          gl_Position = projectionMatrix * eye;
          gl_PointSize = clamp(radius * viewport / max(1.0, -eye.z), 1.0, 148.0);
        }`,
      fragmentShader: `
        uniform vec3 tint;
        uniform float strength;
        uniform float kind;
        varying float vAlpha;
        void main() {
          vec2 xy = (gl_PointCoord - 0.5) * 2.0;
          float d = length(xy);
          float falloff = pow(max(0.0, 1.0 - d), 1.7);
          if (kind > 1.5) {
            float angle = atan(xy.y, xy.x);
            float arm = pow(abs(cos(angle * 3.0)), 12.0) * (1.0 - smoothstep(0.05, 0.92, d));
            falloff = max(falloff, arm * 0.72);
          } else if (kind > 0.5) {
            falloff = exp(-d * d * 7.7) * (1.0 - smoothstep(0.72, 1.0, d));
          }
          gl_FragColor = vec4(tint, vAlpha * strength * falloff);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending
    });
    const points = new T.Points(geometry, material);
    points.frustumCulled = false;
    points.renderOrder = 3;
    parent.add(points);
    return {
      points, material, positions, radii, alpha,
      set(i, x, y, z, radius, opacity) {
        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
        radii[i] = radius;
        alpha[i] = opacity;
      },
      upload() {
        geometry.attributes.position.needsUpdate = true;
        geometry.attributes.radius.needsUpdate = true;
        geometry.attributes.alpha.needsUpdate = true;
      }
    };
  }

  const mist = particleCloud(86, turf);
  const splash = particleCloud(82, turf, 1);
  const fireflies = particleCloud(34, turf, 1, true);
  const growth = particleCloud(12, turf, 1, true);
  const stars = particleCloud(880, scene, 1);
  const snow = particleCloud(665, scene, 2);
  const particles = [mist, splash, fireflies, growth, stars, snow];
  mist.material.uniforms.tint.value.set('#ffe6df');
  splash.material.uniforms.tint.value.set('#d1fcf0');
  fireflies.material.uniforms.tint.value.set('#e8f687');
  growth.material.uniforms.tint.value.set('#f6e697');
  stars.material.uniforms.tint.value.set('#fff0d6');
  snow.material.uniforms.tint.value.set('#f1f6ff');

  const mistRest = Array.from({ length: 86 }, () => [rand(), range(.54, 1.73), range(0, TAU), rand()]);
  const splashRest = Array.from({ length: 82 }, () => [rand(), range(-.78, .78), rand()]);
  const fireRest = Array.from({ length: 34 }, () => {
    const a = range(0, TAU), r = range(.35, .83);
    return [Math.cos(a) * r * 6.2, Math.sin(a) * r * 4.1, range(0, TAU)];
  });
  const starRandom = random(17598);
  for (let i = 0; i < stars.alpha.length; i++) {
    const theta = range(0, TAU, starRandom);
    const height = range(-.16, .72, starRandom);
    const r = 88 * Math.sqrt(1 - height * height);
    stars.set(i, Math.cos(theta) * r, 88 * height - 9, Math.sin(theta) * r,
      range(.23, .88, starRandom), range(.26, .93, starRandom));
  }
  stars.upload();
  stars.points.renderOrder = -2;

  const moonArt = document.createElement('canvas');
  moonArt.width = moonArt.height = 192;
  const moonPaint = moonArt.getContext('2d');
  const moonRng = random(728);
  moonPaint.save();
  moonPaint.beginPath();
  moonPaint.arc(96, 96, 76, 0, TAU);
  moonPaint.clip();
  const moonFill = moonPaint.createLinearGradient(39, 42, 151, 158);
  moonFill.addColorStop(0, '#fff0ce');
  moonFill.addColorStop(1, '#dfbaae');
  moonPaint.fillStyle = moonFill;
  moonPaint.fillRect(0, 0, 192, 192);
  for (let i = 0; i < 45; i++) {
    const x = range(22, 169, moonRng), y = range(23, 169, moonRng);
    const radius = range(5, 23, moonRng);
    moonPaint.beginPath();
    for (let j = 0; j < 6; j++) {
      const a = j * TAU / 6;
      const r = radius * range(.63, 1.11, moonRng);
      moonPaint.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    moonPaint.closePath();
    moonPaint.fillStyle = pick(['#b6919570', '#b6878250', '#f9e9ca55', '#fff9d986'], moonRng);
    moonPaint.fill();
  }
  moonPaint.restore();
  const moonTexture = new T.CanvasTexture(moonArt);
  moonTexture.colorSpace = T.SRGBColorSpace;
  const moon = new T.Sprite(new T.SpriteMaterial({ map: moonTexture, transparent: true, opacity: .5, depthWrite: false, fog: false, toneMapped: false }));
  moon.position.set(.1, -.2, -49.0);
  moon.scale.set(5.45, 5.45, 1);
  moon.renderOrder = -1;
  scene.add(moon);

  const cloudMaterial = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, emissive: '#dfb7cb', emissiveIntensity: .30 });
  const cloudPalette = ['#e9c7c5', '#ead0c1', '#ddbac5', '#efd2bd'];
  const cloudRight = vec(.91, 0, -.415);
  const cloudDepth = vec(.415, 0, .91);
  const cloudLayout = [
    [-20, -4.2, -10, 1.51], [-19, -5.05, -21, .85], [-12.5, -7.4, -5, 1.02],
    [20.2, -2.2, -20, 1.78], [14.7, -5.5, -5.2, 1.35], [16.6, -9.5, -1, 1.29],
    [-31, -6.4, -27, .91], [-28, -9.5, -15, 1.34], [24, -6.0, -24, 1.36],
    [-10.6, -5.1, -28, .65], [10.0, -5.0, -32, .71], [-26, -6, 5, 1.75],
    [24, -5.8, 5, 1.64], [-15, -9.1, 12.5, .97], [11, -10, 16, 1.2],
    [-10, -7.6, 0, .63], [9.9, -8.8, -12, .74]
  ];
  const clouds = cloudLayout.map(([x, y, z, scale], index) => {
    const cloud = new T.Group();
    const base = cloudRight.clone().multiplyScalar(x).addScaledVector(cloudDepth, z);
    base.y = y;
    cloud.position.copy(base);
    cloud.rotation.y = .44 + range(-.28, .28);
    cloud.scale.setScalar(scale);
    scene.add(cloud);

    const batch = new MeshBuilder();
    const rng = random(1441 + index * 17);
    const span = range(2.6, 4.25, rng);
    const mound = range(.78, 1.17, rng);
    gem(batch, 0, -.09, 0, span * .95, .59, 1.11, cloudPalette, orientation(.05, .10, -.04), true, rng);
    for (let i = 0; i < 9; i++) {
      const px = (i - 4) * span * .205 + range(-.23, .21, rng);
      const z = range(-.70, .70, rng);
      const rise = Math.max(0, 1 - Math.abs(px / span)) * mound;
      gem(batch, px, range(.08, .72, rng) * rise, z,
        range(.70, 1.37, rng), range(.52, 1.21, rng) * rise + .15, range(.64, 1.18, rng),
        cloudPalette, orientation(.16, i * .47, .12), i > 1 && i < 7, rng);
    }
    for (const sign of [-1, 1]) {
      gem(batch, sign * (span * .91), -.22, .10, 1.05, .26, .54, cloudPalette, orientation(0, .44, 0), false, rng);
    }
    batch.mesh(cloud, { material: cloudMaterial, cast: false, receive: false });
    return { cloud, base, speed: range(.10, .31), phase: range(0, TAU) };
  });

  const smokeCount = 18;
  const smokeMaterial = new T.MeshStandardMaterial({ color: '#f7d7cd', emissive: '#be99a7', emissiveIntensity: .42, flatShading: true, transparent: true, opacity: .46, depthWrite: false });
  const smoke = new T.InstancedMesh(ico, smokeMaterial, smokeCount);
  smoke.instanceMatrix.setUsage(T.DynamicDrawUsage);
  smoke.frustumCulled = false;
  smoke.renderOrder = 2;
  cottage.add(smoke);
  const smokeDummy = new T.Object3D();
  const smokeRest = Array.from({ length: smokeCount }, (_, i) => [i / smokeCount, range(.82, 1.22), rand()]);
  for (let i = 0; i < smokeCount; i++) {
    smoke.setColorAt(i, color(pick(['#ecd0c2', '#dbb5bf', '#f5d6c3', '#c6a9bd'])));
  }

  const birds = [];
  for (let i = 0; i < 6; i++) {
    const bird = new T.Group();
    scene.add(bird);
    const body = new MeshBuilder();
    const birdColor = ['#e9d4b8', '#fcdfb2', '#ddbdab'];
    gem(body, 0, 0, .10, .075, .060, .23, birdColor);
    gem(body, 0, .01, .32, .044, .042, .064, '#f3d9ae');
    body.triangle(vec(-.065, 0, -.06), vec(.065, 0, -.06), vec(0, .014, -.27), '#c29284');
    body.mesh(bird, { cast: false, receive: false });
    const wings = [-1, 1].map((side) => {
      const group = new T.Group();
      group.position.x = side * .035;
      const wing = new MeshBuilder();
      const a = vec(0, 0, .17), b = vec(side * .24, .044, .28), c = vec(side * .57, .03, .02);
      const d = vec(side * .28, -.02, .005), e = vec(0, 0, -.04);
      for (const [v1, v2, v3, shade] of [[a, b, d, '#f3d1b0'], [b, c, d, '#e8c3aa'], [a, d, e, '#fee2b8']]) {
        wing.triangle(v1, v2, v3, shade);
        wing.triangle(v3, v2, v1, shade);
      }
      wing.mesh(group, { cast: false, receive: false });
      bird.add(group);
      return group;
    });
    bird.scale.setScalar(range(.50, .80));
    birds.push({ bird, wings, theta: .46 + i * 1.05, radius: range(8.3, 11.2), height: range(2.45, 5.5) });
  }

  const rainCount = 750;
  const rainGeometry = new T.BufferGeometry();
  const rainPositions = new Float32Array(rainCount * 6);
  rainGeometry.setAttribute('position', new T.BufferAttribute(rainPositions, 3).setUsage(T.DynamicDrawUsage));
  const rainMaterial = new T.LineBasicMaterial({ color: '#d5edff', transparent: true, opacity: 0, depthWrite: false });
  const rainLines = new T.LineSegments(rainGeometry, rainMaterial);
  rainLines.frustumCulled = false;
  rainLines.renderOrder = 4;
  scene.add(rainLines);
  const rainRest = Array.from({ length: rainCount }, () => [range(-20, 20), range(-17, 17), rand(), range(.53, 1.48)]);
  const snowRest = Array.from({ length: 665 }, () => [range(-20, 20), range(-17, 17), rand(), range(.44, 1.54), range(0, TAU)]);

  const weatherStates = [
    {
      code: 'clear', name: '晴天',
      day: ['#90749c', '#cd899e', '#f6a58f', '#bc7b96', '#ffd2a6'],
      night: ['#191d3a', '#303254', '#66516b', '#493b5c', '#8a6d8e'],
      fog: ['#dfa1a7', '#504768'], daylight: 1,
      icon: 'M8 24a5.7 5.7 0 0 1-.2-11.4A8.5 8.5 0 0 1 24 14a5 5 0 1 1 1 10Z'
    },
    {
      code: 'rain', name: '下雨',
      day: ['#54647c', '#788998', '#a6a2b0', '#73778f', '#adb9ce'],
      night: ['#111c2f', '#243047', '#4c5269', '#333950', '#5b6b8d'],
      fog: ['#9ba5b5', '#3e4865'], daylight: .65,
      icon: 'M8 21a5 5 0 0 1 0-10A8 8 0 0 1 23.5 12a4.5 4.5 0 0 1 1 9H8m3 3-2 4m8-4-2 4m8-4-2 4'
    },
    {
      code: 'snow', name: '下雪',
      day: ['#777f9d', '#a5a4ba', '#d3c1cc', '#a593ae', '#e1d6e7'],
      night: ['#232641', '#404761', '#6e627c', '#514763', '#8c94aa'],
      fog: ['#bdb3c9', '#5b5270'], daylight: .81,
      icon: 'M16 4v24M5.6 10l20.8 12M5.6 22l20.8-12M12 6l4 4 4-4m-8 20 4-4 4 4M6 14l5-1-1-5m12 16-1-5 5-1m-20 0 5 1-1 5m12-16-1 5 5 1'
    }
  ].map((state) => ({ ...state, day: state.day.map(color), night: state.night.map(color), fog: state.fog.map(color) }));
  const skyProperties = ['--sky-top', '--sky-mid', '--sky-low', '--sky-base', '--glow'];
  const skyColors = skyProperties.map(() => color('#000000'));
  const fogMix = color('#000000');
  const blendColor = color('#000000');
  const style = document.documentElement.style;
  const dayHemi = color('#ffe3c9'), nightHemi = color('#aabcf3'), rainHemi = color('#cad9ef');
  const dayEarth = color('#77638c'), nightEarth = color('#61547a');
  const daySun = color('#ffe0b6'), nightSun = color('#96aafa'), rainSun = color('#e0e4f2');
  const dayRim = color('#f7c5e4'), nightRim = color('#a297db');
  const dayWindow = color('#4d6565'), nightWindow = color('#ffc475');
  const dayCloud = color('#ffffff'), nightCloud = color('#7f86b2');
  const daySpray = color('#ffe6df'), nightSpray = color('#b3b7dc');
  let lastLight = -1, lastRain = -1, lastSnow = -1;

  function updateLighting(light, weights) {
    const rain = weights[1], snowCover = weights[2];
    if (Math.abs(light - lastLight) + Math.abs(rain - lastRain) + Math.abs(snowCover - lastSnow) < .001) return;
    lastLight = light;
    lastRain = rain;
    lastSnow = snowCover;
    let daylight = 0;
    for (let i = 0; i < skyProperties.length; i++) {
      skyColors[i].setRGB(0, 0, 0);
      for (let w = 0; w < weatherStates.length; w++) {
        const type = weatherStates[w];
        blendColor.copy(type.day[i]).lerp(type.night[i], light).multiplyScalar(weights[w]);
        skyColors[i].add(blendColor);
      }
      style.setProperty(skyProperties[i], '#' + skyColors[i].getHexString());
    }
    fogMix.setRGB(0, 0, 0);
    weatherStates.forEach((type, w) => {
      daylight += type.daylight * weights[w];
      fogMix.add(blendColor.copy(type.fog[0]).lerp(type.fog[1], light).multiplyScalar(weights[w]));
    });
    scene.fog.color.copy(fogMix);
    scene.fog.density = .010 + rain * .008 + snowCover * .005 + light * .003;
    ambient.color.copy(dayHemi).lerp(rainHemi, rain * .75 + snowCover * .47).lerp(nightHemi, light);
    ambient.groundColor.copy(dayEarth).lerp(nightEarth, light);
    ambient.intensity = mix(2.05, .73, light) * (1 - rain * .16);
    sun.color.copy(daySun).lerp(rainSun, rain * .8 + snowCover * .57).lerp(nightSun, light);
    sun.intensity = mix(2.45 * daylight, .73, light);
    rim.color.copy(dayRim).lerp(nightRim, light);
    rim.intensity = mix(.78, .60, light);
    windows.color.copy(dayWindow).lerp(nightWindow, light);
    windows.emissiveIntensity = light * 2.52;
    stoneGlow.emissiveIntensity = light * 2.62;
    porchLight.intensity = light * 6.0;
    cloudMaterial.color.copy(dayCloud).lerp(nightCloud, light).multiplyScalar(1 - rain * .28);
    cloudMaterial.emissiveIntensity = mix(.30, .035, light);
    stars.material.uniforms.strength.value = light ** 1.12 * (1 - rain * .86 - snowCover * .69);
    stars.points.visible = light > .025;
    moon.material.opacity = mix(.52, .91, light) * (1 - rain * .83 - snowCover * .56);
    fireflies.material.uniforms.strength.value = light ** 1.8;
    mist.material.uniforms.tint.value.copy(daySpray).lerp(nightSpray, light);
  }

  const canvas = renderer.domElement;
  const portal = createHotspots(T, camera, canvas, [
    { id: 'about', roots: [cottage], anchor: () => cottage.localToWorld(vec(-.18, 1.49, 1.53)) },
    { id: 'global', roots: [mill], anchor: () => mill.localToWorld(vec(0, 2.52, 1.04)) },
    { id: 'projects', roots: [river, waterfall], anchor: () => turf.localToWorld(streamPoints[6].p.clone().add(vec(0, .20, 0))) },
    { id: 'creative', roots: [storyTree], anchor: () => turf.localToWorld(storyTree.position.clone().add(vec(.33, 3.37, .80))) }
  ], [groundShell, ...cliff.children, ...seam.children, ...bedrock.children], onEnter);
  const orbitKey = 'my-little-island-orbit';
  let savedOrbit;
  try {
    const stored = JSON.parse(sessionStorage.getItem(orbitKey));
    if (stored && [stored.yaw, stored.pitch, stored.zoom].every(Number.isFinite)) savedOrbit = stored;
  } catch {
    // Some browsers disable session storage.
  }
  let yaw = savedOrbit?.yaw ?? .43;
  let pitch = clamp(savedOrbit?.pitch ?? .285, -.45, 1.27);
  let zoom = clamp(savedOrbit?.zoom ?? 1, .59, 1.90);
  let yawGoal = yaw, pitchGoal = pitch, zoomGoal = zoom;
  let lastInteraction = performance.now();
  let viewWidth = 0, viewHeight = 0, fitDistance = 27, pixelRatio = 1;
  const pointsDown = new Map();
  const aspectView = vec();
  const aim = vec();
  const scaleLimit = (value) => clamp(value, .59, 1.90);
  const interact = () => { lastInteraction = performance.now(); };

  function applyResolution() {
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(viewWidth, viewHeight, false);
    renderer.getDrawingBufferSize(aspectView);
    for (const effect of particles) effect.material.uniforms.viewport.value = aspectView.y;
  }

  function resize() {
    viewWidth = window.innerWidth;
    viewHeight = window.innerHeight;
    const aspect = viewWidth / Math.max(1, viewHeight);
    const compact = viewWidth < 650 || aspect < 1.12;
    fitDistance = Math.max(26.3, 15.1 / (2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * aspect));
    camera.setViewOffset(viewWidth, viewHeight, compact ? 0 : -viewWidth * .064, compact ? -viewHeight * .026 : viewHeight * .046, viewWidth, viewHeight);
    pixelRatio = Math.min(window.devicePixelRatio || 1, viewWidth > 1600 ? 1.2 : 1.55);
    applyResolution();
  }

  window.addEventListener('resize', resize);
  resize();
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener('pointerdown', (event) => {
    if (portal.focused || (event.pointerType === 'mouse' && event.button !== 0)) return;
    canvas.setPointerCapture(event.pointerId);
    pointsDown.set(event.pointerId, { x: event.clientX, y: event.clientY });
    interact();
  });
  canvas.addEventListener('pointermove', (event) => {
    const pointer = pointsDown.get(event.pointerId);
    if (!pointer) return;
    if (pointsDown.size === 1) {
      const factor = .0055 * clamp(700 / viewHeight, .68, 1.35);
      yawGoal -= (event.clientX - pointer.x) * factor;
      pitchGoal = clamp(pitchGoal + (event.clientY - pointer.y) * factor, -.45, 1.27);
    } else if (pointsDown.size === 2) {
      const other = [...pointsDown.entries()].find(([id]) => id !== event.pointerId)[1];
      const before = Math.hypot(pointer.x - other.x, pointer.y - other.y);
      const after = Math.hypot(event.clientX - other.x, event.clientY - other.y);
      if (after > 8 && before > 8) zoomGoal = scaleLimit(zoomGoal * before / after);
    }
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    interact();
  });
  const release = (event) => {
    pointsDown.delete(event.pointerId);
    interact();
  };
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, release);
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    if (portal.focused) return;
    const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewHeight : 1);
    zoomGoal = scaleLimit(zoomGoal * Math.exp(clamp(pixels, -850, 850) * .0011));
    interact();
  }, { passive: false });

  const startTime = performance.now();
  const seconds = () => (performance.now() - startTime) / 1000;
  let isNight = false, weatherIndex = 0, exploded = false, latestTree = null;
  let light = 0, explodeAmount = 0;
  const weather = [1, 0, 0], fromWeather = [1, 0, 0];
  const dayTransition = { from: 0, to: 0, at: -10, length: 3 };
  const layerTransition = { from: 0, to: 0, at: -10, length: 1.15 };
  let weatherAt = -10;
  let audioContext;
  let toastTimer;

  const readTransition = (change, t) => mix(change.from, change.to, smooth(clamp((t - change.at) / change.length, 0, 1)));
  function transition(change, target, time) {
    change.from = readTransition(change, time);
    change.to = target;
    change.at = time;
  }

  function playCue(action) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      audioContext ||= new Audio();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
      const scales = {
        day: isNight ? [392, 293.66] : [440, 587.33],
        weather: [349.23, 440],
        grow: [523.25, 659.25, 783.99],
        explode: exploded ? [293.66, 392] : [392, 293.66]
      };
      const now = audioContext.currentTime;
      scales[action].forEach((frequency, i) => {
        const note = audioContext.createOscillator();
        const envelope = audioContext.createGain();
        const time = now + i * .052;
        note.type = i === 0 ? 'sine' : 'triangle';
        note.frequency.value = frequency;
        envelope.gain.setValueAtTime(.0001, time);
        envelope.gain.exponentialRampToValueAtTime(.019 / (1 + i * .4), time + .035);
        envelope.gain.exponentialRampToValueAtTime(.0001, time + .28);
        note.connect(envelope);
        envelope.connect(audioContext.destination);
        note.start(time);
        note.stop(time + .29);
        note.onended = () => { note.disconnect(); envelope.disconnect(); };
      });
    } catch {
      // The visual controls also work on devices with audio disabled.
    }
  }

  function notify(message) {
    const toast = get('toast');
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('visible');
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2100);
  }

  const actions = {
    day(time) {
      isNight = !isNight;
      transition(dayTransition, isNight ? 1 : 0, time);
      get('day').setAttribute('aria-pressed', String(isNight));
      get('light-label').textContent = isNight ? '夜晚' : '白昼';
    },
    weather(time) {
      weatherIndex = (weatherIndex + 1) % weatherStates.length;
      weather.forEach((weight, index) => { fromWeather[index] = weight; });
      weatherAt = time;
      const chosen = weatherStates[weatherIndex];
      get('conditions').dataset.weather = chosen.code;
      get('weather-label').textContent = chosen.name;
      get('weather-icon').setAttribute('d', chosen.icon);
      get('weather').dataset.active = String(weatherIndex !== 0);
    },
    grow(time) {
      latestTree = plant(time);
      notify('一棵新树正在长大');
    },
    explode(time) {
      exploded = !exploded;
      layerTransition.length = reducedMotion ? .55 : 1.15;
      transition(layerTransition, exploded ? 1 : 0, time);
      get('explode').setAttribute('aria-pressed', String(exploded));
    }
  };

  function activate(action) {
    interact();
    actions[action](seconds());
    playCue(action);
  }

  for (const action of Object.keys(actions)) get(action).addEventListener('click', () => activate(action));
  const shortcuts = { d: 'day', w: 'weather', g: 'grow', e: 'explode' };
  window.addEventListener('keydown', (event) => {
    if (!portal.active || portal.focused || document.querySelector('dialog[open]') ||
        event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    const action = shortcuts[event.key.toLowerCase()];
    if (!action) return;
    event.preventDefault();
    activate(action);
  });

  const layerOffsets = [2.1, .03, -2.00, -4.23];
  const layerCenters = [-.28, -1.43, -3.02, -5.19];
  const layerWidths = [5.36, 5.02, 4.26, 3.19];
  const projected = vec(), cameraRight = vec();
  function setLayerLabels(amount) {
    cameraRight.setFromMatrixColumn(camera.matrixWorld, 0);
    for (let i = 0; i < tags.length; i++) {
      const label = tags[i];
      label.hidden = amount < .17;
      if (label.hidden) continue;
      projected.set(0, layerCenters[i] + layers[i].position.y, 0).addScaledVector(cameraRight, layerWidths[i]).project(camera);
      const x = clamp((projected.x + 1) * viewWidth / 2, 12, viewWidth - (viewWidth < 600 ? 95 : 150));
      const y = clamp((1 - projected.y) * viewHeight / 2 - 12, 38, viewHeight - 95);
      label.style.transform = 'translate(' + x.toFixed(1) + 'px, ' + y.toFixed(1) + 'px)';
      label.style.opacity = smooth(clamp((amount - .17) / .55, 0, 1)).toFixed(3);
    }
  }

  const shiftedFall = waterEnd.clone().addScaledVector(out, .80);
  function animateWater(time, spread) {
    fallTime.value = time * (reducedMotion ? .68 : 1);
    fallMaterial.opacity = 1 - spread * .94;
    mist.material.uniforms.strength.value = 1 - spread * .87;
    splash.material.uniforms.strength.value = 1 - spread * .85;
    for (let i = 0; i < mistRest.length; i++) {
      const [phase, strength, angle, offset] = mistRest[i];
      const t = fract(time * .36 * strength + phase);
      const drift = strength * (.19 + 1.20 * t);
      const side = Math.cos(angle) * drift;
      const forward = Math.sin(angle) * drift + t * .64;
      const y = waterEnd.y - 3.73 - t * strength * .96 + offset * .40;
      mist.set(i, shiftedFall.x + out.x * forward + cross.x * side, y, shiftedFall.z + out.z * forward + cross.z * side,
        (.45 + t * 1.45) * strength, Math.sin(t * Math.PI) * .53);
    }
    for (let i = 0; i < splashRest.length; i++) {
      const [phase, across, speed] = splashRest[i];
      const t = fract(time * (.65 + speed) + phase);
      const fromShelf = i % 4 === 0;
      const y = fromShelf ? waterEnd.y - 1.64 + Math.sin(t * Math.PI) * .25 - t * .40 : waterEnd.y + .11 - t * 4.27;
      const forward = fromShelf ? .57 + t * .38 : .12 + t ** 1.25 * (1.07 + .14 * speed);
      splash.set(i, waterEnd.x + out.x * forward + cross.x * across, y, waterEnd.z + out.z * forward + cross.z * across,
        fromShelf ? .17 : .11 + speed * .09, Math.sin(t * Math.PI) * (fromShelf ? .66 : .94));
    }
    mist.upload();
    splash.upload();
  }

  function animateSmoke(time) {
    for (let i = 0; i < smokeRest.length; i++) {
      const [phase, strength, offset] = smokeRest[i];
      const age = fract(time * .225 + phase);
      const wisps = Math.sin(age * 7.0 + time * 1.00);
      const size = (.09 + age * .33) * strength * (1 - smooth(clamp((age - .58) / .42, 0, 1)) * .93);
      smokeDummy.position.set(chimneyX + age ** 1.45 * 2.85 + wisps * age * .21,
        3.79 + age * 1.74, chimneyZ - age * .58 + Math.sin(offset * TAU) * age * .23);
      smokeDummy.rotation.set(age * .88, age * strength + i, age * .63);
      smokeDummy.scale.set(size * 1.38, size, size * .91);
      smokeDummy.updateMatrix();
      smoke.setMatrixAt(i, smokeDummy.matrix);
    }
    smoke.instanceMatrix.needsUpdate = true;
  }

  function animatePrecipitation(time) {
    const rain = weather[1], snowfall = weather[2];
    rainLines.visible = rain > .012;
    snow.points.visible = snowfall > .012;
    if (rainLines.visible) {
      for (let i = 0; i < rainRest.length; i++) {
        const [x, z, phase, speed] = rainRest[i];
        const t = fract(phase + time * (.49 + .23 * speed));
        const px = x + 2.8 * t, py = 11 - t * 24, pz = z + .61 * t;
        rainPositions.set([px, py, pz, px - .072 * speed, py + .69 * speed, pz - .048], i * 6);
      }
      rainGeometry.attributes.position.needsUpdate = true;
      rainMaterial.opacity = rain * mix(.59, .41, light);
    }
    if (snow.points.visible) {
      for (let i = 0; i < snowRest.length; i++) {
        const [x, z, phase, speed, angle] = snowRest[i];
        const t = fract(phase + time * (.049 + .038 * speed));
        const wobble = time * (.56 + speed * .34) + angle;
        snow.set(i, x + Math.sin(wobble) * .66 + t * 1.6, 11 - t * 23.8, z + Math.cos(wobble * .87) * .51,
          .13 + speed * .18, Math.sin(t * Math.PI) * .94);
      }
      snow.material.uniforms.strength.value = snowfall;
      snow.upload();
    }
  }

  function animateFireflies(time) {
    fireflies.points.visible = light > .16;
    if (!fireflies.points.visible) return;
    for (let i = 0; i < fireRest.length; i++) {
      const [x, z, phase] = fireRest[i];
      const orbit = time * (.48 + i % 4 * .12) + phase;
      const rise = .58 + .54 * Math.sin(orbit * .92 + i);
      const shimmer = .19 + .81 * (.5 + .5 * Math.sin(orbit * 2.8)) ** 2;
      fireflies.set(i, x + Math.sin(orbit) * .66, .36 + rise, z + Math.cos(orbit) * .46, .24 + shimmer * .16, shimmer);
    }
    fireflies.upload();
  }

  function animateGrowth(time) {
    const age = latestTree ? time - latestTree.plantedAt : 4;
    growth.points.visible = age < 2.23;
    if (!growth.points.visible) return;
    const { position } = latestTree.pivot;
    for (let i = 0; i < 12; i++) {
      const theta = i / 12 * TAU + age * 2.1;
      const radius = .30 + age * .21 + i % 3 * .08;
      const y = position.y + .12 + .35 * age + i % 4 * .10;
      growth.set(i, position.x + Math.cos(theta) * radius, y, position.z + Math.sin(theta) * radius,
        .23 + i % 4 * .036, Math.sin(age / 2.23 * Math.PI) * .86);
    }
    growth.upload();
  }

  let then = startTime;
  let shadowAt = -1;
  let frameAverage = 16.6, resolutionAt = 3.8;
  let firstFrame = true;
  sun.shadow.autoUpdate = false;
  function frame(stamp) {
    const frameLength = stamp - then;
    const dt = Math.min(.05, Math.max(.001, frameLength / 1000));
    const time = (stamp - startTime) / 1000;
    then = stamp;

    if (!portal.active) {
      requestAnimationFrame(frame);
      return;
    }

    if (!portal.focused && !portal.hovering && !reducedMotion && pointsDown.size === 0 && stamp - lastInteraction > 6200) {
      yawGoal += dt * .036 * smooth(clamp((stamp - lastInteraction - 6200) / 1500, 0, 1));
    }
    const dragEase = 1 - Math.exp(-dt * 13);
    yaw = mix(yaw, yawGoal, dragEase);
    pitch = mix(pitch, pitchGoal, dragEase);
    zoom = mix(zoom, zoomGoal, dragEase);

    light = readTransition(dayTransition, time);
    explodeAmount = readTransition(layerTransition, time);
    const weatherMix = smooth(clamp((time - weatherAt) / 1.05, 0, 1));
    for (let i = 0; i < weather.length; i++) weather[i] = mix(fromWeather[i], i === weatherIndex ? 1 : 0, weatherMix);
    updateLighting(light, weather);
    layers.forEach((layer, i) => { layer.position.y = layerOffsets[i] * explodeAmount; });

    const distance = fitDistance * zoom * (1 + explodeAmount * (viewWidth < 650 ? .28 : .38));
    aim.set(0, -.84 - explodeAmount * .68, 0);
    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * distance,
      Math.sin(pitch) * distance + aim.y, Math.cos(yaw) * Math.cos(pitch) * distance);
    portal.frame(stamp, aim, viewWidth, viewHeight);
    setLayerLabels(explodeAmount);

    const wind = weather[1] * .77 + weather[2] * .28;
    const motion = reducedMotion ? .48 : 1;
    rotor.rotation.z -= dt * (.35 + wind * .39) * motion;
    if (firstFrame) rotor.rotation.z = .48;
    for (const tree of trees) {
      const breeze = (1 + wind) * motion;
      tree.pivot.rotation.z = Math.sin(time * 1.56 + tree.phase) * .037 * breeze;
      tree.pivot.rotation.x = Math.cos(time * 1.18 + tree.phase * 1.4) * .030 * breeze;
      const age = time - tree.plantedAt;
      if (age <= 2.17) {
        const t = clamp(age / 2.17, 0, 1);
        tree.pivot.scale.setScalar(tree.size * (.025 + .975 * smooth(t)));
      } else if (tree.pivot.scale.x !== tree.size) {
        tree.pivot.scale.setScalar(tree.size);
      }
    }
    for (const { cloud, base, speed, phase } of clouds) {
      cloud.position.copy(base).addScaledVector(cloudRight, Math.sin(time * speed * .14 + phase) * 2.10);
      cloud.position.y += Math.sin(time * .1 + phase) * .17;
    }
    for (let i = 0; i < birds.length; i++) {
      const { bird, wings, theta, radius, height } = birds[i];
      const angle = theta + time * (.226 + i * .007) * motion;
      bird.position.set(radius * Math.cos(angle), height + Math.sin(time * .88 + i) * .32, radius * Math.sin(angle));
      bird.rotation.set(-.05, -angle, -.13);
      const flap = Math.sin(time * (7.4 + i * .27) + i * .26) * (.35 + Math.sin(time * 1.10 + i) * .23) * motion;
      wings[0].rotation.z = -flap;
      wings[1].rotation.z = flap;
    }

    animateWater(time, explodeAmount);
    animateSmoke(time);
    animateFireflies(time);
    animateGrowth(time);
    animatePrecipitation(time);
    if (time - shadowAt > .062) {
      sun.shadow.needsUpdate = true;
      shadowAt = time;
    }

    renderer.render(scene, camera);
    if (firstFrame) {
      get('loader').classList.add('ready');
      get('island-home').dataset.scene = 'ready';
      get('loader').setAttribute('aria-hidden', 'true');
      firstFrame = false;
    }

    if (frameLength < 200) frameAverage = mix(frameAverage, frameLength, .027);
    if (time > resolutionAt && frameAverage > 20 && pixelRatio > .73) {
      pixelRatio = Math.max(.73, pixelRatio * .85);
      applyResolution();
      resolutionAt = time + 3;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return {
    focusRoom(id) {
      yawGoal = yaw;
      pitchGoal = pitch;
      zoomGoal = zoom;
      try {
        sessionStorage.setItem(orbitKey, JSON.stringify({ yaw, pitch, zoom }));
      } catch {
        // In-memory camera state is still preserved.
      }
      return portal.focus(id);
    },
    setVisible(value) {
      portal.setVisible(value);
      pointsDown.clear();
      interact();
    }
  };
}
