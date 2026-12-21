// The real three.js with a renderer that draws nothing, for next/nogl.html (made by tools/mknogl.py; not part of the game).
export * from '../lib/three.module.min.js';
// anything not listed below: a value that can be called, built, read from and used as a number (0) without complaint
const hole = () => { const f = function () { return p }; const p = new Proxy(f, { get(t, k) { if (k === Symbol.toPrimitive) return () => 0; if (k === 'then') return undefined; if (k === Symbol.iterator) return function* () { }; return p }, apply() { return p }, construct() { return p }, set() { return true } }); return p };
export class WebGLRenderer {
  constructor(o = {}) {
    const cv = o.canvas || document.createElement('canvas'); let w = cv.width || 300, h = cv.height || 150, pr = 1, rt = null;
    const base = {
      isWebGLRenderer: true, coordinateSystem: 2000, domElement: cv, autoClear: true, toneMapping: 0, toneMappingExposure: 1, outputColorSpace: 'srgb', localClippingEnabled: false, sortObjects: true,
      shadowMap: { enabled: false, type: 0 }, xr: { enabled: false, isPresenting: false, addEventListener() { }, getCamera() { } },
      info: { reset() { }, render: { calls: 0, triangles: 0, frame: 0 }, memory: { textures: 0, geometries: 0 }, programs: [] },
      capabilities: { isWebGL2: true, maxTextureSize: 4096, maxCubemapSize: 4096, maxSamples: 4, getMaxAnisotropy: () => 1, precision: 'highp' },
      properties: { get: () => ({}), remove() { } }, extensions: { get: () => null, has: () => false },
      getContext: () => hole(),
      getPixelRatio: () => pr, setPixelRatio: v => { pr = v }, getSize: v => v.set(w, h), setSize: (a, b) => { w = a; h = b },
      getDrawingBufferSize: v => v.set(w * pr, h * pr), getRenderTarget: () => rt, setRenderTarget: t => { rt = t || null },
      getActiveCubeFace: () => 0, getActiveMipmapLevel: () => 0, getClearColor: c => c, getClearAlpha: () => 1,
      getViewport: v => v, getScissor: v => v, getScissorTest: () => false,
      render() { }, compile() { return new Set() }, compileAsync: async () => { }, clear() { }, setClearColor() { }, setClearAlpha() { }, dispose() { }, initTexture() { }, setAnimationLoop() { }, readRenderTargetPixels() { },
    };
    return new Proxy(base, { get: (t, k) => k in t ? t[k] : (typeof k === 'symbol' ? undefined : (t[k] = hole())), set: (t, k, v) => { t[k] = v; return true } });
  }
}
