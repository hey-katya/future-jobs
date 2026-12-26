// Map of a job: each task is a mountain. Height = how much it depends on the person,
// width = share of working time, water = what AI does alone. Plain WebGL2.
const Relief = (() => {
  const SX = 1.8, SZ = 1.05, H = 0.8, NEAR = 0.3, FAR = 9;
  const waterAt = level => 0.2 + 0.42 * level;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // Peak height is set so the water covers it exactly when AI's share reaches one half.
  function peakHeight(auto) {
    const a = clamp(auto / 100, 0.01, 0.97);
    const h = waterAt((Math.log(0.5) / Math.log(1 - a) - 1) / 1.6);
    return h > 0.65 ? 0.65 + 0.33 * Math.tanh((h - 0.65) / 0.5) : Math.max(0.06, h);
  }

  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
    const p = hash(i, j) + (hash(i + 1, j) - hash(i, j)) * a;
    const q = hash(i, j + 1) + (hash(i + 1, j + 1) - hash(i, j + 1)) * a;
    return p + (q - p) * b;
  }
  const ridge = (x, y) => {
    let s = 0, k = 0.55;
    for (let o = 0; o < 4; o++) { s += k * (1 - Math.abs(2 * noise(x, y) - 1)); x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; k *= 0.5; }
    return s;
  };

  function place(tasks, narrow) {
    const n = tasks.length, xs = narrow ? 0.72 : 1.32;
    const rank = tasks.map((t, i) => [peakHeight(t.auto), i]).sort((a, b) => b[0] - a[0]).map(r => r[1]);
    // keep the tallest mountains right of centre, clear of the input
    const cols = tasks.map((_, i) => n > 1 ? i / (n - 1) : 0.5).sort((a, b) => Math.abs(a - 0.6) - Math.abs(b - 0.6));
    return tasks.map((t, i) => {
      const r = rank.indexOf(i), u = n > 1 ? r / (n - 1) : 0.5;
      const col = narrow ? [0, 1, 0.45, 0.05, 0.95, 0.5, 0, 1][i] : cols[r];
      return { x: (col * 2 - 1) * xs + Math.sin(i * 4.1) * 0.05, z: -0.6 + u * 1.12, h: peakHeight(t.auto), r: 0.1 + 0.046 * Math.sqrt(t.share) };
    });
  }

  function heightAt(peaks, x, z) {
    const wx = noise(x * 2.3 + 5, z * 2.3) - 0.5, wz = noise(x * 2.3, z * 2.3 + 9) - 0.5;
    const rg = ridge(x * 1.9 + 3, z * 1.9 + 1);
    let sum = 1, near = 0;
    for (const p of peaks) {
      const raw = Math.hypot(x - p.x, z - p.z), warp = Math.min(1, raw / 0.25) * 0.34;
      const d = Math.hypot(x - p.x + wx * warp, z - p.z + wz * warp) / p.r;
      const own = Math.exp(-((raw / 0.09) ** 2));
      near = Math.max(near, own);
      sum += Math.exp(14 * p.h / (1 + d * d) ** 1.45 * (1 + (rg - 0.62) * 0.75 * (1 - own))) - 1;
    }
    return Math.log(sum) / 14 + 0.13 * rg * (1 - near);
  }

  const COMMON = `#version 300 es
  precision highp float;
  uniform float uM,uW,uAsp,uYaw,uPitch,uD,uF,uTime,uRip; uniform vec2 uOff,uPx; uniform vec3 uSel;
  vec3 view(vec3 p){float c=cos(uYaw),s=sin(uYaw);float x=p.x*c-p.z*s,z=p.x*s+p.z*c,y=p.y*${H};
    float cp=cos(uPitch),sp=sin(uPitch);return vec3(x,y*cp-z*sp,z*cp+y*sp);}
  vec4 proj(vec3 p){vec3 v=view(p);float w=uD-v.z;
    return vec4(uF*v.x/uAsp+uOff.x*w,uF*v.y+uOff.y*w,(w*${(FAR + NEAR).toFixed(1)}-${(2 * FAR * NEAR).toFixed(2)})/${(FAR - NEAR).toFixed(1)},w);}
  float mixAt(float x){float d=.4*(x+${SX})/${(2 * SX).toFixed(1)};return smoothstep(d,d+.6,uM);}
  `;
  const V_MESH = COMMON + `
  layout(location=0) in vec4 aP; layout(location=1) in vec3 aA; layout(location=2) in vec3 aB;
  void main(){gl_Position=proj(vec3(aP.x,mix(aA.x,aB.x,mixAt(aP.x))-.006,aP.y));}`;
  const F_MESH = `#version 300 es
  precision mediump float;out vec4 o;void main(){o=vec4(0.);}`;
  const V_DASH = COMMON + `
  layout(location=0) in vec4 aP; layout(location=1) in vec3 aA; layout(location=2) in vec3 aB; layout(location=3) in vec2 aC;
  out vec4 vCol;
  void main(){
    vec3 g=mix(aA,aB,mixAt(aP.x));
    vec3 p=vec3(aP.x,g.x,aP.y);
    vec2 t=normalize(vec2(-g.z,g.y)*(g.z>0.?-1.:1.)+vec2(.35,0.));
    vec3 dir=normalize(vec3(t.x,(g.y*t.x+g.z*t.y)*${H},t.y));
    float len=.0068*(.7+.6*aP.w);
    vec4 a=proj(p-dir*len),b=proj(p+dir*len);
    vec2 sa=a.xy/a.w/uPx,sb=b.xy/b.w/uPx,q=normalize(sb-sa+vec2(1e-4,0.));
    vec4 c=aC.x<0.?a:b;
    float under=smoothstep(.004,-.02,g.x-uW),shore=1.-smoothstep(0.,.016,abs(g.x-uW));
    float wide=mix(.8,1.25,clamp((uD+1.2-c.w)/2.4,0.,1.))*(1.+.5*shore);
    c.xy+=vec2(-q.y,q.x)*aC.y*uPx*wide*c.w;
    vec3 n=normalize(vec3(-g.y,1.1,-g.z));
    float lit=clamp(dot(n,normalize(vec3(-.75,.5,.28))),0.,1.);
    float sel=exp(-dot(aP.xy-uSel.xy,aP.xy-uSel.xy)/.035)*uSel.z;
    vec3 chalk=vec3(.953,.945,.929),ai=vec3(.671,.616,1.);
    vCol.rgb=mix(chalk,ai,max(under,shore));
    vCol.a=aP.z*mix((.16+.95*pow(lit,1.6)),.34,under);
    vCol.a=clamp(vCol.a+shore*.45*aP.z+sel*.35,0.,1.);
    gl_Position=c;
  }`;
  const F_DASH = `#version 300 es
  precision mediump float;in vec4 vCol;out vec4 o;void main(){o=vec4(vCol.rgb*vCol.a,vCol.a);}`;
  const V_SEA = COMMON + `
  layout(location=0) in vec2 aS; out float vA; uniform float uDpr;
  void main(){
    float e=length(aS/vec2(2.35,1.4));
    float w=sin(aS.x*7.+uTime*1.4+sin(aS.y*5.))*.006+sin(aS.y*11.-uTime*1.1+aS.x*3.)*.005;
    gl_Position=proj(vec3(aS.x,uW+w*(.35+uRip),aS.y));
    float crest=.5+.5*sin(aS.x*9.+aS.y*14.+uTime*.9+sin(aS.x*4.)*2.);
    vA=smoothstep(1.,.55,e)*(.28+.5*crest);
    gl_PointSize=uDpr*mix(1.3,2.7,crest)*(3.4/gl_Position.w)*.9;
  }`;
  const F_SEA = `#version 300 es
  precision mediump float;in float vA;out vec4 o;
  void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;o=vec4(vec3(.671,.616,1.)*vA,vA);}`;

  return function create(canvas, onFrame) {
    let gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let W = 1, Hh = 1, dpr = 1, narrow = false, peaks = [], tasks = [];
    let level = 0, water = waterAt(0), morph = 1, morphStart = 0, yaw = -0.12, yawTo = -0.12, sel = -1, selK = 0, busy = false;
    let until = 0, raf = 0, visible = true, last = 0, time = 0;
    const cam = () => {
      const asp = W / Hh, D = 3.5, pitch = narrow ? 0.62 : 0.5;
      return { asp, D, pitch, F: Math.max(0.5 * D * asp, narrow ? 1.75 : 2.3), ox: narrow ? 0 : 0.05, oy: narrow ? -0.2 : -0.44 };
    };
    function project(x, h, z) {
      const k = cam(), c = Math.cos(yaw), s = Math.sin(yaw), cp = Math.cos(k.pitch), sp = Math.sin(k.pitch);
      const X = x * c - z * s, Z = x * s + z * c, Y = h * H, w = k.D - (Z * cp + Y * sp);
      return { x: (k.F * X / k.asp / w + k.ox + 1) / 2 * W, y: (1 - (k.F * (Y * cp - Z * sp) / w + k.oy)) / 2 * Hh, w };
    }

    let NX, NZ, count, A, B, base, bufA, bufB, progs, vaoMesh, vaoDash, vaoSea, seaCount, idxCount;
    if (gl) try { setup(); } catch { gl = null; }
    // Phones may take the graphics memory away in the background. Build the map again when it comes back.
    canvas.addEventListener('webglcontextlost', e => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => { if (gl) { setup(); set(tasks, false); } });

    function program(v, f) {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
        const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      }
      gl.linkProgram(p);
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
      return { p, u };
    }
    function buffer(data, target = gl.ARRAY_BUFFER) { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.DYNAMIC_DRAW); return b; }
    function attr(loc, buf, size, div) { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(loc, div); }

    function setup() {
      const small = Math.min(innerWidth, screen.width) < 700;
      NX = small ? 210 : 310; NZ = small ? 130 : 180; count = NX * NZ;
      progs = { mesh: program(V_MESH, F_MESH), dash: program(V_DASH, F_DASH), sea: program(V_SEA, F_SEA) };
      base = new Float32Array(count * 4); A = new Float32Array(count * 3); B = new Float32Array(count * 3);
      for (let j = 0, i = 0; j < NZ; j++) for (let k = 0; k < NX; k++, i++) {
        const x = (k / (NX - 1) * 2 - 1) * SX + (hash(k, j) - 0.5) * 0.005, z = (j / (NZ - 1) * 2 - 1) * SZ + (hash(j, k + 9) - 0.5) * 0.005;
        // ragged edge instead of a rectangle
        const e = Math.max(Math.abs(x / SX) ** 3, Math.abs(z / SZ) ** 3) + (noise(x * 3, z * 3) - 0.5) * 0.7;
        base.set([x, z, 1 - smooth(0.52, 1, e), hash(k + 3, j + 5)], i * 4);
      }
      const idx = new Uint32Array((NX - 1) * (NZ - 1) * 6);
      for (let j = 0, i = 0; j < NZ - 1; j++) for (let k = 0; k < NX - 1; k++) {
        const a = j * NX + k; idx.set([a, a + 1, a + NX, a + 1, a + NX + 1, a + NX], i); i += 6;
      }
      idxCount = idx.length;
      const bufP = buffer(base); bufA = buffer(A); bufB = buffer(B);
      const corners = buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
      vaoMesh = gl.createVertexArray(); gl.bindVertexArray(vaoMesh);
      attr(0, bufP, 4, 0); attr(1, bufA, 3, 0); attr(2, bufB, 3, 0); buffer(idx, gl.ELEMENT_ARRAY_BUFFER);
      vaoDash = gl.createVertexArray(); gl.bindVertexArray(vaoDash);
      attr(0, bufP, 4, 1); attr(1, bufA, 3, 1); attr(2, bufB, 3, 1); attr(3, corners, 2, 0);
      const sea = [], step = small ? 0.036 : 0.027;
      for (let z = -1.5; z < 1.5; z += step) for (let x = -2.4; x < 2.4; x += step) sea.push(x + (Math.round(z / step) % 2 ? step / 2 : 0), z);
      seaCount = sea.length / 2;
      vaoSea = gl.createVertexArray(); gl.bindVertexArray(vaoSea); attr(0, buffer(new Float32Array(sea)), 2, 0);
      gl.bindVertexArray(null);
    }

    function field(out) {
      const dx = 2 * SX / (NX - 1), dz = 2 * SZ / (NZ - 1);
      for (let i = 0; i < count; i++) out[i * 3] = (peaks.length ? heightAt(peaks, base[i * 4], base[i * 4 + 1]) : 0.02) * (0.25 + 0.75 * base[i * 4 + 2]);
      for (let j = 0, i = 0; j < NZ; j++) for (let k = 0; k < NX; k++, i++) {
        const l = k ? i - 1 : i, r = k < NX - 1 ? i + 1 : i, u = j ? i - NX : i, d = j < NZ - 1 ? i + NX : i;
        out[i * 3 + 1] = (out[r * 3] - out[l * 3]) / (2 * dx); out[i * 3 + 2] = (out[d * 3] - out[u * 3]) / (2 * dz);
      }
    }
    function set(next, animate = true) {
      tasks = next; peaks = place(tasks, narrow);
      if (gl) {
        for (let i = 0; i < count; i++) {
          const d = 0.4 * (base[i * 4] + SX) / (2 * SX), m = smooth(d, d + 0.6, morph);
          for (let c = 0; c < 3; c++) A[i * 3 + c] += (B[i * 3 + c] - A[i * 3 + c]) * m;
        }
        field(B);
        gl.bindBuffer(gl.ARRAY_BUFFER, bufA); gl.bufferSubData(gl.ARRAY_BUFFER, 0, A);
        gl.bindBuffer(gl.ARRAY_BUFFER, bufB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, B);
      }
      const move = animate && !calm.matches;
      morph = move ? 0 : 1; morphStart = performance.now();
      kick(move ? 2600 : 50);
    }
    // Draws only while something changes, then rests.
    function kick(ms = 1800) { until = Math.max(until, performance.now() + ms); if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(frame); } }

    function frame(now) {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const ease = calm.matches ? 1 : 1 - Math.exp(-dt * 6);
      if (morph < 1) morph = Math.min(1, (now - morphStart) / 1500);
      water += (waterAt(level) - water) * ease; yaw += (yawTo - yaw) * ease; selK += ((sel >= 0 ? 1 : 0) - selK) * ease;
      const rip = calm.matches ? 0 : busy ? 1.6 : clamp((until - now) / 1600, 0, 1);
      time += dt * Math.min(1, rip);
      if (gl) draw(rip);
      onFrame(peaks.map(p => { const top = project(p.x, Math.max(p.h, water), p.z); return { ...top, under: p.h < water + 0.004 }; }), { W, H: Hh, narrow });
      if (busy || now < until) raf = requestAnimationFrame(frame);
    }
    function draw(rip) {
      const k = cam(), s = peaks[sel];
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const use = pr => {
        gl.useProgram(pr.p); const u = pr.u;
        gl.uniform1f(u.uM, morph); gl.uniform1f(u.uW, water); gl.uniform1f(u.uAsp, k.asp); gl.uniform1f(u.uYaw, yaw); gl.uniform1f(u.uPitch, k.pitch);
        gl.uniform1f(u.uD, k.D); gl.uniform1f(u.uF, k.F); gl.uniform2f(u.uOff, k.ox, k.oy); gl.uniform2f(u.uPx, 2 * dpr / canvas.width, 2 * dpr / canvas.height);
        gl.uniform3f(u.uSel, s ? s.x : 0, s ? s.z : 0, selK); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uRip, rip); gl.uniform1f(u.uDpr, dpr);
      };
      gl.disable(gl.BLEND); gl.colorMask(false, false, false, false);
      use(progs.mesh); gl.bindVertexArray(vaoMesh); gl.drawElements(gl.TRIANGLES, idxCount, gl.UNSIGNED_INT, 0);
      gl.colorMask(true, true, true, true); gl.enable(gl.BLEND); gl.depthMask(false);
      use(progs.dash); gl.bindVertexArray(vaoDash); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
      use(progs.sea); gl.bindVertexArray(vaoSea); gl.drawArrays(gl.POINTS, 0, seaCount);
      gl.bindVertexArray(null);
    }

    const ro = new ResizeObserver(() => {
      const r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return;
      W = r.width; Hh = r.height; dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(Hh * dpr);
      const was = narrow; narrow = W < 640;
      if (was !== narrow && tasks.length) set(tasks, false); else kick(80);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) kick(400); else if (raf) { cancelAnimationFrame(raf); raf = 0; } });
    io.observe(canvas);

    let drag = null;
    canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, yaw: yawTo }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => { if (drag) { yawTo = clamp(drag.yaw + (e.clientX - drag.x) / 700, -0.6, 0.6); kick(900); } });
    for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { drag = null; });

    return {
      ok: !!gl, set,
      level(v) { level = v; kick(2200); },
      select(i) { sel = i; kick(1200); },
      busy(v) { busy = v; kick(); },
    };
  };
})();
