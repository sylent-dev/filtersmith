// The floor of style D: one full-screen fragment shader in plain WebGL (about 2 KB compressed, no
// library). The page gives it the place, the colour and the beam of each drop; it draws the stones,
// the pool of light under each drop, and the beams. Still when the visitor asked to reduce motion.
(() => {
  const MAX = 16;
  const canvas = document.querySelector(".fs-scene");
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return;
  const FRAGMENT = `precision highp float;
uniform vec2 size; uniform float time; uniform vec3 player; uniform vec4 drops[${MAX}]; uniform vec3 colours[${MAX}];
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a*noise(p); p = p*2.07 + 3.1; a *= .5; } return s; }
// The floor seen from above, as the game does: no horizon, the far stones smaller.
vec2 ground(vec2 px){ vec2 p = (px - vec2(size.x*.5, 0.)) / size.y; float z = 3.4 / (2.7 - p.y); return vec2(p.x*z, z*1.25)*3.7; }
// Flagstones in rows of uneven widths: the height of a point, its joints dug.
float stones(vec2 w, out float id){
  float row = floor(w.y); float x = w.x*.5 + hash(vec2(row, 7.))*5.; float cell = floor(x);
  float cut = .28 + .44*hash(vec2(cell, row)); float fx = fract(x); float side = step(cut, fx);
  id = hash(vec2(cell*2. + side, row));
  float dx = min(abs(fx - cut), min(fx, 1. - fx)) / .5; float dy = min(fract(w.y), 1. - fract(w.y));
  float wear = .09*noise(w*3.); float joint = smoothstep(.01, .09 + wear, min(dx, dy) - .03*noise(w*6.));
  return joint*(.62 + .16*id) + .17*fbm(w*2.2) + .018*noise(w*11.)*joint;
}
void main(){
  vec2 px = gl_FragCoord.xy; vec2 w = ground(px); float id, unused; float h = stones(w, id);
  vec2 e = vec2(.035, 0.); vec3 n = normalize(vec3(h - stones(w + e.xy, unused), .06, h - stones(w + e.yx, unused)));
  vec3 stone = mix(vec3(.105,.115,.115), vec3(.165,.155,.135), id) * (.45 + .8*h);
  float wet = smoothstep(.52, .7, fbm(w*.55 + 4.));
  vec3 light = vec3(.10,.125,.14) * (.55 + .45*n.y);
  vec3 shine = vec3(0.);
  vec3 lamp = vec3(ground(player.xy) - w, .9);
  float reach = player.z / (1. + .16*dot(lamp.xy, lamp.xy));
  light += vec3(1.05,.72,.42) * reach * max(0., dot(n, normalize(vec3(lamp.x, 1.3, lamp.y)))) * (.93 + .07*noise(vec2(time*5., 1.)));
  vec3 beams = vec3(0.);
  for (int i = 0; i < ${MAX}; i++) {
    float power = drops[i].z; if (power < .004) continue;
    vec2 d = ground(drops[i].xy) - w; float dist = dot(d, d);
    vec3 l = normalize(vec3(d.x, .35, d.y));
    light += colours[i] * power * 1.5 * max(0., dot(n, l)) / (1. + 1.5*dist);
    shine += colours[i] * power * (.25 + wet) * pow(max(0., dot(n, normalize(l + vec3(0., .8, -.6)))), 24.) / (1. + 1.*dist);
    float beam = drops[i].w * power; if (beam < .01) continue;
    float up = (px.y - drops[i].y) / size.y; float across = abs(px.x - drops[i].x) / size.y;
    float rise = step(0., up) * exp(-up*2.6);
    float motes = .75 + .5*noise(vec2((px.x - drops[i].x)/size.y*90., up*26. - time*1.6));
    beams += colours[i]*beam*rise*(1.0*exp(-across*120.)*motes + .16*exp(-across*20.)) + vec3(1.,.9,.75)*beam*rise*.75*exp(-across*520.);
  }
  vec3 c = stone*light*2.5 + shine*.55;
  float haze = fbm(w*.45 + vec2(time*.03, time*.02));
  c += vec3(.02,.028,.032)*haze;
  c += beams;
  vec2 v = px/size - .5; c *= 1. - .75*dot(v, v);
  c = c / (1. + c*.55); c = pow(c, vec3(.86));
  gl_FragColor = vec4(c + (hash(px + fract(time)) - .5)/160., 1.);
}`;
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  };
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, "attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }"));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(["size", "time", "player", "drops", "colours"].map((name) => [name, gl.getUniformLocation(program, name)]));

  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const rgb = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const lights = Array.from({ length: MAX }, () => ({ power: 0, target: 0, beam: 0, colour: [0, 0, 0], x: 0, y: 0 }));
  const pointer = { x: null, y: null, goalX: null, goalY: null };
  let frame = 0;
  let last = 0;

  // Each drop lights the floor just under its label.
  function place(box, scale) {
    const labels = [...document.querySelectorAll(".fs-drop")].slice(0, MAX);
    lights.forEach((light, index) => {
      const label = labels[index];
      light.target = label && !label.classList.contains("is-hidden") ? (label.dataset.beam ? 1 : 0.42) : 0;
      if (!label) return;
      const rect = label.querySelector(".fs-drop-label").getBoundingClientRect();
      light.x = (rect.left + rect.width / 2 - box.left) * scale;
      light.y = (box.bottom - rect.top - rect.height * 0.35) * scale;
      light.colour = rgb(label.dataset.beam || label.dataset.light);
      light.beam = label.dataset.beam ? 1 : 0;
    });
  }

  function draw(now) {
    frame = 0;
    if (document.documentElement.dataset.style !== "floor") return;
    const box = canvas.getBoundingClientRect();
    const visible = box.bottom > 0 && box.top < innerHeight && box.width > 0;
    const moving = !still.matches && !document.hidden;
    if (moving && visible && now - last < 30) return void (frame = requestAnimationFrame(draw));
    if (visible) {
      last = now;
      const scale = Math.min(1, 900 / box.width);
      const width = Math.round(box.width * scale);
      const height = Math.round(box.height * scale);
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      gl.viewport(0, 0, width, height);
      place(box, scale);
      for (const light of lights) light.power = moving ? light.power + (light.target - light.power) * 0.14 : light.target;
      const homeX = innerWidth >= 1000 ? 0.7 : 0.5;
      const goalX = pointer.goalX === null ? box.width * homeX : pointer.goalX - box.left;
      const goalY = pointer.goalY === null ? box.height * 0.55 : box.bottom - pointer.goalY;
      pointer.x = pointer.x === null || !moving ? goalX : pointer.x + (goalX - pointer.x) * 0.1;
      pointer.y = pointer.y === null || !moving ? goalY : pointer.y + (goalY - pointer.y) * 0.1;
      gl.uniform2f(at.size, width, height);
      gl.uniform1f(at.time, moving ? now / 1000 : 0);
      gl.uniform3f(at.player, pointer.x * scale, pointer.y * scale, 0.75);
      gl.uniform4fv(at.drops, lights.flatMap((light) => [light.x, light.y, light.power, light.beam]));
      gl.uniform3fv(at.colours, lights.flatMap((light) => light.colour));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (moving) frame = requestAnimationFrame(draw);
  }
  const ask = () => { if (!frame) frame = requestAnimationFrame(draw); };
  if (matchMedia("(pointer: fine)").matches) addEventListener("pointermove", (event) => { pointer.goalX = event.clientX; pointer.goalY = event.clientY; ask(); });
  for (const event of ["fs-update", "resize", "scroll"]) addEventListener(event, ask);
  document.addEventListener("visibilitychange", ask);
  still.addEventListener("change", ask);
  ask();
})();
