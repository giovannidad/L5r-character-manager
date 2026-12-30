// Disegna i dadi come solidi con gli spigoli smussati: un corpo unico, con luce continua.
// Un solo contesto WebGL fuori schermo; il risultato viene copiato nel canvas di ogni dado.
import { FACES } from './dice.js';

export const VIEW = 96; // lato del riquadro di un dado, in pixel CSS
const PHI = (1 + Math.sqrt(5)) / 2;
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (v) => mul(v, 1 / Math.hypot(...v));

/** Base (destra, giù, normale) di una faccia, con "giù" il più possibile verso `hint`. */
function basis(n, hint) {
  const d = unit(add(hint, mul(n, -dot(hint, n))));
  return { r: cross(d, n), d, n };
}

const cube = [[0, 0, 1], [1, 0, 0], [0, -1, 0], [0, 1, 0], [-1, 0, 0], [0, 0, -1]]
  .map((n) => basis(n, Math.abs(n[1]) ? [0, 0, -n[1]] : [0, 1, 0]));

const normals = [];
for (const a of [1, -1]) {
  for (const b of [PHI, -PHI]) normals.push(unit([0, a, b]), unit([a, b, 0]), unit([b, 0, a]));
}
// "Giù" punta verso una faccia vicina (uno spigolo), così in alto resta un vertice.
const dodeca = normals.map((n) => basis(n, normals.find((m) => Math.abs(dot(n, m) - 1 / Math.sqrt(5)) < 0.01)));

// radius: distanza centro-faccia; round: raggio di smussatura
const SHAPES = {
  ring: { faces: cube, radius: 27, round: 7.5, body: '#1d191b', ink: '#f3e2b4', gloss: [0.85, 48] },
  skill: { faces: dodeca, radius: 36, round: 6.5, body: '#f1e6c8', ink: '#6d1414', gloss: [0.38, 28] },
};

// ---------- simboli ----------

export const PATHS = {
  // successo: fiore a quattro petali
  S: { d: 'M10 1C13 5 13 7 10 10C7 7 7 5 10 1ZM19 10C15 13 13 13 10 10C13 7 15 7 19 10ZM10 19C7 15 7 13 10 10C13 13 13 15 10 19ZM1 10C5 7 7 7 10 10C7 13 5 13 1 10Z' },
  // successo esplosivo: stella a otto punte
  E: { d: 'M10 0L12 6L17 3L14 8L20 10L14 12L17 17L12 14L10 20L8 14L3 17L6 12L0 10L6 8L3 3L8 6ZM10 7.5a2.5 2.5 0 1 0 .01 0Z', rule: 'evenodd' },
  // opportunità: spirale di cerchi
  O: { d: 'M10 10a2 2 0 0 1 4 0a5 5 0 0 1-10 0a8 8 0 0 1 16 0', stroke: 2.4 },
  // turbamento: saetta
  T: { d: 'M12 0L3 11H9L7 20L17 8H11Z' },
};

const CELL = 128;
const SPAN = 54; // quanti pixel del modello copre una cella della texture
const COLS = 4;
const ROWS = 3;

const atlases = {};
/** Immagine con una cella per faccia: colore del dado e simboli incisi. */
function atlas(type) {
  if (atlases[type]) return atlases[type];
  const { body, ink } = SHAPES[type];
  const canvas = document.createElement('canvas');
  canvas.width = CELL * COLS;
  canvas.height = CELL * ROWS;
  const g = canvas.getContext('2d');
  g.fillStyle = body;
  g.fillRect(0, 0, canvas.width, canvas.height);
  FACES[type].forEach((face, i) => {
    const symbols = [...face];
    const size = (symbols.length > 1 ? 16 : 24) * (CELL / SPAN);
    const top = Math.floor(i / COLS) * CELL + (CELL - size) / 2 + (type === 'skill' ? 4 : 0);
    let left = (i % COLS) * CELL + (CELL - size * symbols.length) / 2;
    for (const s of symbols) {
      const { d, rule, stroke } = PATHS[s];
      const path = new Path2D(d);
      // un velo chiaro sotto e il colore sopra: il simbolo sembra inciso
      for (const [offset, color] of [[2.5, type === 'ring' ? '#000000' : '#ffffff'], [0, ink]]) {
        g.save();
        g.translate(left, top + offset);
        g.scale(size / 20, size / 20);
        if (stroke) {
          g.strokeStyle = color;
          g.lineWidth = stroke;
          g.lineCap = 'round';
          g.stroke(path);
        } else {
          g.fillStyle = color;
          g.fill(path, rule || 'nonzero');
        }
        g.restore();
      }
      left += size;
    }
  });
  atlases[type] = canvas;
  return canvas;
}

// ---------- geometria ----------

/** Vertici di un solido regolare con tutte le facce a distanza `h` dal centro. */
function corners(faces, h) {
  const found = [];
  for (let i = 0; i < faces.length; i++) {
    for (let j = i + 1; j < faces.length; j++) {
      for (let k = j + 1; k < faces.length; k++) {
        const [a, b, c] = [faces[i].n, faces[j].n, faces[k].n];
        const det = dot(a, cross(b, c));
        if (Math.abs(det) < 1e-6) continue;
        const p = mul(add(add(cross(b, c), cross(c, a)), cross(a, b)), h / det);
        if (faces.every((f) => dot(f.n, p) <= h + 1e-4) && !found.some((q) => Math.hypot(...add(p, mul(q, -1))) < 1e-3)) found.push(p);
      }
    }
  }
  return found;
}

/** Ordina in senso circolare attorno all'asse. */
function around(items, axis, pointOf) {
  const centre = mul(items.reduce((s, it) => add(s, pointOf(it)), [0, 0, 0]), 1 / items.length);
  const u = unit(add(pointOf(items[0]), mul(centre, -1)));
  const v = cross(axis, u);
  const angle = (it) => { const p = add(pointOf(it), mul(centre, -1)); return Math.atan2(dot(p, v), dot(p, u)); };
  return [...items].sort((a, b) => angle(a) - angle(b));
}

/**
 * Solido smussato = solido più piccolo "gonfiato" di `round`: facce piane,
 * spigoli a cilindro e vertici sferici. Vertice: posizione, normale, coordinate texture.
 */
function mesh(type) {
  const { faces, radius, round } = SHAPES[type];
  const verts = corners(faces, radius - round);
  const data = [];
  const plain = [0.004, 0.004];
  const push = (corner, normal, uv = plain) => data.push(...add(corner, mul(normal, round)), ...normal, ...uv);
  const STEPS = 6;
  const blend = (a, b, c, i, j) => unit(add(add(mul(a, (STEPS - i - j) / STEPS), mul(b, i / STEPS)), mul(c, j / STEPS)));

  const onFace = faces.map(({ n }) => around(verts.filter((p) => Math.abs(dot(n, p) - (radius - round)) < 1e-3), n, (p) => p));

  // facce
  faces.forEach((f, index) => {
    const uv = (p) => {
      const q = add(p, mul(f.n, round));
      return [((index % COLS) + 0.5 + dot(q, f.r) / SPAN) / COLS, (Math.floor(index / COLS) + 0.5 + dot(q, f.d) / SPAN) / ROWS];
    };
    const ring = onFace[index];
    for (let i = 1; i < ring.length - 1; i++) for (const p of [ring[0], ring[i], ring[i + 1]]) push(p, f.n, uv(p));
  });

  // spigoli
  for (let a = 0; a < faces.length; a++) {
    for (let b = a + 1; b < faces.length; b++) {
      const shared = onFace[a].filter((p) => onFace[b].includes(p));
      if (shared.length !== 2) continue;
      const [p, q] = shared;
      for (let i = 0; i < STEPS; i++) {
        const n0 = unit(add(mul(faces[a].n, 1 - i / STEPS), mul(faces[b].n, i / STEPS)));
        const n1 = unit(add(mul(faces[a].n, 1 - (i + 1) / STEPS), mul(faces[b].n, (i + 1) / STEPS)));
        push(p, n0); push(q, n0); push(q, n1);
        push(p, n0); push(q, n1); push(p, n1);
      }
    }
  }

  // vertici
  verts.forEach((p) => {
    const touching = faces.filter((_, i) => onFace[i].includes(p)).map((f) => f.n);
    const centre = unit(touching.reduce(add, [0, 0, 0]));
    const ordered = around(touching, centre, (n) => n);
    ordered.forEach((n, k) => {
      const next = ordered[(k + 1) % ordered.length];
      for (let i = 0; i < STEPS; i++) {
        for (let j = 0; j < STEPS - i; j++) {
          // il lato opposto al centro combacia con l'arco dello spigolo
          push(p, blend(centre, n, next, i, j)); push(p, blend(centre, n, next, i + 1, j)); push(p, blend(centre, n, next, i, j + 1));
          if (i + j < STEPS - 1) { push(p, blend(centre, n, next, i + 1, j)); push(p, blend(centre, n, next, i + 1, j + 1)); push(p, blend(centre, n, next, i, j + 1)); }
        }
      }
    });
  });
  return new Float32Array(data);
}

// ---------- orientamento ----------

const times = (a, b) => a.map((row) => b[0].map((_, j) => row[0] * b[0][j] + row[1] * b[1][j] + row[2] * b[2][j]));
const rad = (deg) => (deg * Math.PI) / 180;
const rotX = (a) => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]];
const rotY = (a) => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]];
const TILT = times(rotX(rad(-17)), rotY(rad(19)));

/** Orientamento a dado fermo: la faccia uscita guarda chi legge, leggermente di sbieco. */
export function restMatrix(die) {
  const { r, d, n } = SHAPES[die.type].faces[die.face];
  // ogni dado si ferma un po' ruotato; l'angolo dipende dal dado, così resta uguale a ogni ridisegno
  const yaw = ((die.id * 137.5) % 56) - 28;
  return spun([0, 0, 1], yaw, times(TILT, [r, d, n]));
}

/** Rotazione di `degrees` attorno ad `axis`, applicata sopra un orientamento. */
export function spun(axis, degrees, matrix) {
  const [x, y, z] = axis;
  const [c, s] = [Math.cos(rad(degrees)), Math.sin(rad(degrees))];
  const t = 1 - c;
  return times([
    [t * x * x + c, t * x * y - s * z, t * x * z + s * y],
    [t * x * y + s * z, t * y * y + c, t * y * z - s * x],
    [t * x * z - s * y, t * y * z + s * x, t * z * z + c],
  ], matrix);
}

// ---------- WebGL ----------

const VERTEX = `
attribute vec3 aPos; attribute vec3 aNormal; attribute vec2 aUv;
uniform mat3 uRot;
varying vec3 vNormal; varying vec3 vPos; varying vec2 vUv;
void main() {
  vec3 p = uRot * aPos; // x a destra, y in basso, z verso chi guarda
  vNormal = uRot * aNormal; vPos = p; vUv = aUv;
  float w = (420.0 - p.z) / 420.0;
  gl_Position = vec4(p.x / ${VIEW / 2}.0, -p.y / ${VIEW / 2}.0, -p.z / 200.0 * w, w);
}`;

const FRAGMENT = `
precision mediump float;
uniform sampler2D uTex; uniform vec2 uGloss;
varying vec3 vNormal; varying vec3 vPos; varying vec2 vUv;
void main() {
  vec3 n = normalize(vNormal);
  vec3 eye = normalize(vec3(0.0, 0.0, 420.0) - vPos);
  vec3 key = normalize(vec3(-0.45, -0.75, 0.6));
  vec3 fill = normalize(vec3(0.8, 0.1, 0.45));
  vec3 base = texture2D(uTex, vUv).rgb;
  float light = 0.42 + 0.66 * max(dot(n, key), 0.0) + 0.2 * max(dot(n, fill), 0.0);
  float spec = pow(max(dot(n, normalize(key + eye)), 0.0), uGloss.y) * uGloss.x
             + pow(max(dot(n, normalize(fill + eye)), 0.0), uGloss.y) * uGloss.x * 0.35;
  float rim = pow(1.0 - max(dot(n, eye), 0.0), 3.0);
  gl_FragColor = vec4(base * light + vec3(spec) + vec3(0.20, 0.17, 0.13) * rim, 1.0);
}`;

let engine;
function createEngine() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  // se il telefono libera la memoria grafica, si ricrea al disegno successivo
  canvas.addEventListener('webglcontextlost', () => { engine = undefined; });
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const at = (name) => gl.getAttribLocation(program, name);
  const shapes = {};
  for (const type of Object.keys(SHAPES)) {
    const data = mesh(type);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, atlas(type));
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    shapes[type] = { buffer, texture, count: data.length / 8 };
  }
  const attributes = [['aPos', 3, 0], ['aNormal', 3, 3], ['aUv', 2, 6]].map(([name, size, offset]) => ({ location: at(name), size, offset }));
  const rot = gl.getUniformLocation(program, 'uRot');
  const gloss = gl.getUniformLocation(program, 'uGloss');

  return (type, matrix, pixels) => {
    if (canvas.width !== pixels) canvas.width = canvas.height = pixels;
    const shape = shapes[type];
    gl.viewport(0, 0, pixels, pixels);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER, shape.buffer);
    gl.bindTexture(gl.TEXTURE_2D, shape.texture);
    for (const { location, size, offset } of attributes) {
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 32, offset * 4);
    }
    gl.uniformMatrix3fv(rot, false, [0, 1, 2].flatMap((c) => matrix.map((row) => row[c])));
    gl.uniform2fv(gloss, SHAPES[type].gloss);
    gl.drawArrays(gl.TRIANGLES, 0, shape.count);
    return canvas;
  };
}

/** Disegna il dado nel canvas. Senza WebGL mostra la faccia uscita su un riquadro piano. */
export function draw(target, die, matrix = restMatrix(die)) {
  const pixels = Math.round(VIEW * Math.min(3, window.devicePixelRatio || 1));
  if (target.width !== pixels) target.width = target.height = pixels;
  const g = target.getContext('2d');
  g.clearRect(0, 0, pixels, pixels);
  if (engine === undefined) engine = createEngine();
  if (engine) {
    g.drawImage(engine(die.type, matrix, pixels), 0, 0);
    return;
  }
  const side = pixels * 0.68;
  const at = (pixels - side) / 2;
  g.save();
  g.beginPath();
  if (g.roundRect) g.roundRect(at, at, side, side, side * 0.2);
  else g.rect(at, at, side, side);
  g.clip();
  g.drawImage(atlas(die.type), (die.face % COLS) * CELL, Math.floor(die.face / COLS) * CELL, CELL, CELL, at, at, side, side);
  g.restore();
}
