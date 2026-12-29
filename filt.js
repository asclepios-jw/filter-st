// 되풀이되는 한 박동에 1차 고역 필터를 거는 계산. src/make_data.py의 filt, st와 같다
const FS = 500;
function filt(w, fc, both) {
  const N = w.length, o = new Float64Array(N), M = Math.min(N >> 1, Math.ceil(60 * N / FS)); let mean = 0; for (const v of w) mean += v / N;
  // 필터가 덜어 내는 것만 계산해서 뺀다. 높은 물결일수록 덜어 내는 것이 0에 가깝다
  o.set(w); for (let n = 0; n < N; n++) o[n] -= mean;
  for (let k = 1; k <= M; k++) { let a = 0, b = 0; const q = 2 * Math.PI * k / N, f = k * FS / N, d = f * f + fc * fc; for (let n = 0; n < N; n++) { a += w[n] * Math.cos(q * n); b += w[n] * Math.sin(q * n); } a *= 2 / N; b *= 2 / N; if (N % 2 === 0 && k === N >> 1) { a /= 2; b /= 2; }
    const re = fc * fc / d, im = both ? 0 : -fc * f / d; for (let n = 0; n < N; n++) { const c = Math.cos(q * n), s = Math.sin(q * n); o[n] -= re * (a * c + b * s) + im * (b * c - a * s); } }
  return o;
}
const pr = w => { let s = 0; for (let i = -4; i < 5; i++) s += w[(i + w.length) % w.length]; return s / 9; };
const st = (w, off) => { let s = 0; for (let i = off + 28; i < off + 33; i++) s += w[i]; return s / 5 - pr(w); };
// 높이 A, 폭 T초인 네모 펄스를 필터에 넣은 값. t는 펄스가 시작한 뒤의 초
function pulse(t, fc, both, A = 3, T = .1) { const w = 2 * Math.PI * fc, x = t >= 0 && t < T ? A : 0, e = v => Math.exp(-w * v); if (!both) return t < 0 ? 0 : t < T ? A * e(t) : A * (e(t) - e(t - T)); const h = v => v < 0 ? e(-v) / 2 : 1 - e(v) / 2; return x - A * (h(t) - h(t - T)); }
if (typeof module !== 'undefined') module.exports = { filt, st, pr, pulse };
