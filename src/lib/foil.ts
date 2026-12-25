// HoloCard 的着色器（WGSL）：闪膜、金属边框、反光。颜色是材质本身的，写在这里，不跟主题走。
// px、py 是光照过来的位置，-1 到 1，中间是 0；on 是有没有人在看，0 到 1。

/** 闪膜的种类，次序就是着色器里的编号。 */
export const foils = ["none", "rainbow", "cosmos", "laser", "crystal", "burst", "gold"] as const;
export type HoloFoil = (typeof foils)[number];

const common = /* wgsl */ `
fn hash(p: vec2f) -> f32 {
  let q = bitcast<vec2u>(vec2i(floor(p)));
  var h = q.x * 374761393u + q.y * 668265263u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  return f32(h ^ (h >> 16u)) / 4294967295.0;
}
fn noise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2f(1.0, 0.0)), u.x), mix(hash(i + vec2f(0.0, 1.0)), hash(i + vec2f(1.0, 1.0)), u.x), u.y);
}
fn spectrum(t: f32) -> vec3f {
  return 0.5 + 0.5 * cos(6.28318 * (vec3f(t) + vec3f(0.0, 0.33, 0.67)));
}
`;

/** 闪膜：读出下面的画面，按明暗和纹路加上反光。 */
export const foilShader = `
struct Uniforms { px: f32, py: f32, on: f32, kind: f32, strength: f32 }
${common}
fn luma(c: vec3f) -> f32 { return dot(c, vec3f(0.299, 0.587, 0.114)); }

// 斜向的细光栅，色带随角度滑动。
fn rainbow_foil(p: vec2f, shift: f32, relief: f32) -> vec3f {
  let t = p.x * 0.75 + p.y * 0.55 + relief * 0.35;
  let bars = 0.55 + 0.45 * sin(p.x * 420.0);
  let band = pow(0.5 + 0.5 * sin((t - shift) * 9.5), 1.6);
  return spectrum(t * 1.5 - shift * 1.2) * (0.2 + band) * (0.65 + 0.35 * bars);
}

// 三层星点，每颗有自己的角度，转到才亮；大的带十字光芒。
fn cosmos_foil(p: vec2f, shift: f32) -> vec3f {
  var sum = spectrum(noise(p * 3.0) + p.y * 0.4 - shift) * pow(noise(p * 4.0 + 7.0), 2.0) * 0.55;
  for (var layer = 0; layer < 3; layer++) {
    let k = f32(layer);
    let size = 8.0 + k * 13.0;
    let cell = floor(p * size) + k * 37.0;
    let centre = vec2f(hash(cell), hash(cell + 19.0)) * 0.56 + 0.22;
    let d = abs(fract(p * size) - centre);
    let big = hash(cell + 5.0);
    let disc = smoothstep(0.05 + 0.2 * big, 0.0, length(d));
    let cross = smoothstep(0.05, 0.0, min(d.x, d.y)) * smoothstep(0.5, 0.0, max(d.x, d.y)) * step(0.55, big);
    let glint = pow(0.5 + 0.5 * sin(6.28318 * hash(cell + 3.0) + shift * 11.0), 6.0);
    sum += (spectrum(hash(cell + 11.0) + shift) * 0.75 + 0.25) * (disc + cross * 1.3) * glint * (1.6 - k * 0.3);
  }
  return sum;
}

// 菱形切面，四个朝向，各反各的光。
fn laser_foil(p: vec2f, shift: f32, light: vec2f) -> vec3f {
  let q = vec2f(p.x + p.y, p.x - p.y) * 8.0;
  let f = fract(q) - 0.5;
  let wide = abs(f.x) > abs(f.y);
  let across = select(vec2f(-1.0, 0.0), vec2f(1.0, 0.0), f.x > 0.0);
  let along = select(vec2f(0.0, -1.0), vec2f(0.0, 1.0), f.y > 0.0);
  let lit = 0.5 + 0.5 * dot(select(along, across, wide), light);
  let seam = smoothstep(0.0, 0.03, abs(abs(f.x) - abs(f.y)));
  let fine = 0.75 + 0.25 * sin(select(q.x, q.y, wide) * 90.0);
  return spectrum(hash(floor(q)) * 0.35 + p.y * 0.5 - shift) * pow(lit, 2.2) * mix(1.7, fine, seam) * 1.25;
}

// 碎冰：不规则的晶面，边缘有折光的亮线。
fn crystal_foil(p: vec2f, shift: f32, light: vec2f) -> vec3f {
  let s = p * 6.5;
  var near = 9.0;
  var second = 9.0;
  var id = vec2f(0.0);
  for (var y = -1; y <= 1; y++) {
    for (var x = -1; x <= 1; x++) {
      let cell = floor(s) + vec2f(f32(x), f32(y));
      let d = distance(s, cell + vec2f(hash(cell), hash(cell + 41.0)));
      if (d < near) { second = near; near = d; id = cell; } else if (d < second) { second = d; }
    }
  }
  let angle = hash(id + 3.0) * 6.28318;
  let lit = pow(0.5 + 0.5 * dot(vec2f(cos(angle), sin(angle)), light), 3.0);
  let edge = smoothstep(0.09, 0.0, second - near);
  return spectrum(hash(id + 13.0) * 0.6 + near * 0.5 - shift) * (lit * 1.15 + 0.08) + spectrum(near + shift) * edge * (0.35 + lit);
}

// 从中心射出去的光芒，长短不一，随角度转动。
fn burst_foil(p: vec2f, uv: vec2f, shift: f32) -> vec3f {
  let from_centre = uv - vec2f(0.5, 0.46);
  let turn = atan2(from_centre.y * 1.4, from_centre.x) / 6.28318;
  let far = length(from_centre);
  let ray = pow(noise(vec2f(turn * 46.0 + 50.0, shift * 1.6)), 2.4) + 0.7 * pow(noise(vec2f(turn * 120.0 + 90.0, 4.0 - shift * 2.4)), 3.0);
  let dust = step(0.985, hash(p * 210.0)) * pow(0.5 + 0.5 * sin(hash(p * 210.0 + 9.0) * 40.0 + shift * 14.0), 3.0);
  return spectrum(turn * 2.0 + far * 0.9 - shift) * ray * 2.1 * smoothstep(0.02, 0.3, far) + dust * 1.6;
}

// 鎏金：细密的水波纹刻线，只反金色的光。
fn gold_foil(p: vec2f, shift: f32, light: vec2f) -> vec3f {
  let s = p * vec2f(9.0, 18.0);
  let row = floor(s.y);
  let q = vec2f(fract(s.x + 0.5 * (row - 2.0 * floor(row * 0.5))) - 0.5, fract(s.y));
  let ring = length(q * vec2f(1.0, 0.55) - vec2f(0.0, 0.55));
  let line = pow(0.5 + 0.5 * sin(ring * 46.0), 4.0);
  let sweep = pow(0.5 + 0.5 * sin((p.x * 0.8 + p.y * 0.6 - shift * 0.9) * 6.5), 3.0);
  let dust = step(0.975, hash(p * 190.0)) * pow(0.5 + 0.5 * sin(hash(p * 190.0 + 5.0) * 50.0 + shift * 12.0), 3.0);
  return vec3f(1.0, 0.8, 0.38) * (line * (0.25 + sweep) + sweep * 0.65) + vec3f(1.0, 0.95, 0.75) * dust * 1.8;
}

fn shade(uv: vec2f) -> vec4f {
  let source = sample_content(uv);
  if (uniforms.kind < 0.5) { return source; }
  let c = source.rgb;
  let px = 1.5 / nsh.size;
  // 画面的明暗起伏当成浮雕，光从侧面照。
  let slope = vec2f(
    luma(sample_content(uv + vec2f(px.x, 0.0)).rgb) - luma(sample_content(uv - vec2f(px.x, 0.0)).rgb),
    luma(sample_content(uv + vec2f(0.0, px.y)).rgb) - luma(sample_content(uv - vec2f(0.0, px.y)).rgb)
  );
  let light = vec2f(uniforms.px, uniforms.py) + vec2f(0.12, -0.2);
  let relief = dot(slope, light);
  let p = uv * vec2f(1.0, nsh.size.y / nsh.size.x);
  let shift = uniforms.px * 0.5 + uniforms.py * 0.38;
  var foil = vec3f(0.0);
  if (uniforms.kind < 1.5) { foil = rainbow_foil(p, shift, relief); }
  else if (uniforms.kind < 2.5) { foil = cosmos_foil(p, shift); }
  else if (uniforms.kind < 3.5) { foil = laser_foil(p, shift, normalize(light)); }
  else if (uniforms.kind < 4.5) { foil = crystal_foil(p, shift, normalize(light)); }
  else if (uniforms.kind < 5.5) { foil = burst_foil(p, uv, shift); }
  else { foil = gold_foil(p, shift, normalize(light)); }

  let spot = 1.0 - 0.6 * smoothstep(0.15, 1.05, distance(uv, vec2f(uniforms.px, uniforms.py) * 0.5 + 0.5));
  let amount = uniforms.strength * mix(0.6, 1.0, uniforms.on) * spot;
  // 先把画面压深一点，反光叠上去才鲜艳，不会发灰。
  let deep = mix(c, c * c * (3.0 - 2.0 * c) * 0.82, 0.75 * amount);
  let glow = clamp(foil * amount, vec3f(0.0), vec3f(1.6));
  // 一半像颜色减淡：越亮的地方烧得越亮；一半直接加：暗处也看得到。
  let burnt = deep / max(vec3f(0.18), 1.0 - glow * 0.62);
  let added = deep + glow * (0.14 + 0.3 * luma(c));
  let lit = mix(added, burnt, 0.55) + relief * 1.1 * amount;
  return vec4f(clamp(lit, vec3f(0.0), vec3f(1.0)), source.a);
}`;

/** 金属边框：拉丝、倒角，和随角度移动的高光。`metal` 是金、银、黑、彩。 */
export const frames = ["gold", "silver", "black", "prism"] as const;
export type HoloFrame = (typeof frames)[number] | "none";

export const frameShader = `
struct Uniforms { px: f32, py: f32, on: f32, metal: f32, radius: f32, width: f32 }
${common}
fn box(q: vec2f, half: vec2f, r: f32) -> f32 {
  let d = abs(q) - half + r;
  return length(max(d, vec2f(0.0))) + min(max(d.x, d.y), 0.0) - r;
}
fn shade(uv: vec2f) -> vec4f {
  let q = (uv - 0.5) * nsh.size;
  let half = nsh.size * 0.5;
  let depth = -box(q, half, uniforms.radius);
  let grain = noise(vec2f(q.x * 0.35 + q.y * 0.35, (q.x - q.y) * 2.6)) - 0.5;
  let along = (q.x + q.y * 0.8) / nsh.size.x;
  let bands = 0.5 + 0.5 * sin((along - uniforms.px * 0.9 - uniforms.py * 0.7) * 5.2 + grain * 0.9);
  let shine = pow(bands, 5.0);
  var low = vec3f(0.36, 0.20, 0.03);
  var mid = vec3f(0.85, 0.62, 0.20);
  var high = vec3f(1.0, 0.95, 0.72);
  if (uniforms.metal > 0.5) { low = vec3f(0.30, 0.32, 0.36); mid = vec3f(0.68, 0.70, 0.75); high = vec3f(1.0); }
  if (uniforms.metal > 1.5) { low = vec3f(0.03, 0.03, 0.04); mid = vec3f(0.13, 0.13, 0.16); high = vec3f(0.62, 0.64, 0.72); }
  if (uniforms.metal > 2.5) {
    let c = spectrum(along * 0.9 - uniforms.px * 0.6 - uniforms.py * 0.4);
    low = c * 0.35 + 0.08; mid = c * 0.6 + 0.28; high = c * 0.3 + 0.75;
  }
  var c = mix(low, mid, smoothstep(0.0, 0.62, bands + grain * 0.25));
  c = mix(c, high, shine * (0.55 + 0.45 * uniforms.on));
  // 外沿和内沿各一道倒角，朝着光的亮，背光的暗。
  let outward = normalize(q / half + vec2f(0.0001));
  let facing = dot(outward, normalize(vec2f(uniforms.px, uniforms.py) + vec2f(-0.35, -0.55)));
  let outer = smoothstep(1.8, 0.0, depth);
  let inner = smoothstep(1.6, 0.0, abs(depth - uniforms.width + 0.8));
  c += (outer - inner) * facing * 0.38;
  return vec4f(clamp(c, vec3f(0.0), vec3f(1.0)), 1.0);
}`;

/** 最上面的反光，跟着光走。 */
export const glareShader = `
struct Uniforms { px: f32, py: f32, on: f32 }
fn shade(uv: vec2f) -> vec4f {
  let d = distance(uv, vec2f(uniforms.px, uniforms.py) * 0.5 + 0.5);
  let bright = pow(smoothstep(0.8, 0.0, d), 3.0) * 0.3 * uniforms.on;
  let dark = smoothstep(0.55, 1.35, d) * 0.4 * uniforms.on;
  return select(vec4f(0.0, 0.0, 0.02, dark), vec4f(1.0, 1.0, 1.0, bright), bright > dark);
}`;
