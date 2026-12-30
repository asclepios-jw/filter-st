// 되풀이되는 한 박동에 1차 고역 필터를 거는 계산. src/make_data.py의 filt, st와 같다
const FS = 500;
// 필터가 덜어 내는 몫(1 - H)의 [실수, 허수]. kind 0: 한 방향 1차, 1: 한 방향 2차(버터워스), 2: 앞뒤로 1차
function cut(f, fc, kind) { if (kind !== 1) { const d = f * f + fc * fc; return [fc * fc / d, kind ? 0 : -fc * f / d]; } const a = fc * fc - f * f, b = Math.SQRT2 * fc * f, d = a * a + b * b; return [1 + f * f * a / d, -f * f * b / d]; }
// 한 박동을 이루는 물결의 세기 [코사인, 사인]. 60Hz까지만 본다(그 위는 필터가 거의 건드리지 않는다)
function waves(w) { const N = w.length, M = Math.min(N >> 1, Math.ceil(60 * N / FS)), A = [], B = [], C = Float64Array.from({ length: N }, (_, n) => Math.cos(2 * Math.PI * n / N)), S = Float64Array.from({ length: N }, (_, n) => Math.sin(2 * Math.PI * n / N)); let mean = 0; for (const v of w) mean += v / N; for (let k = 1; k <= M; k++) { let a = 0, b = 0; for (let n = 0, j = 0; n < N; n++) { a += w[n] * C[j]; b += w[n] * S[j]; j += k; if (j >= N) j -= N; } const g = N % 2 === 0 && k === N >> 1 ? 1 / N : 2 / N; A.push(a * g); B.push(b * g); } return { N, A, B, C, S, mean }; }
// 필터가 덜어 내는 것만 계산해서 뺀다. at을 주면 그 자리들만 계산한다
function filt(w, fc, kind, W = waves(w), at = null) {
  const { N, A, B, C, S, mean } = W, P = at || w.map((_, n) => n), o = new Float64Array(N); for (const n of P) o[n] = w[n] - mean;
  A.forEach((a, i) => { const k = i + 1, b = B[i], [re, im] = cut(k * FS / N, fc, kind), p = re * a + im * b, q = re * b - im * a; for (const n of P) { const j = n * k % N; o[n] -= p * C[j] + q * S[j]; } }); return o;
}
const stAt = (N, off) => [N - 4, N - 3, N - 2, N - 1, 0, 1, 2, 3, 4, off + 28, off + 29, off + 30, off + 31, off + 32];
const pr = w => { let s = 0; for (let i = -4; i < 5; i++) s += w[(i + w.length) % w.length]; return s / 9; };
const st = (w, off) => { let s = 0; for (let i = off + 28; i < off + 33; i++) s += w[i]; return s / 5 - pr(w); };
// 높이 A, 폭 T초인 네모 펄스를 필터에 넣은 값. t는 펄스가 시작한 뒤의 초
function pulse(t, fc, kind, A = 3, T = .1) { const w = 2 * Math.PI * fc, x = t >= 0 && t < T ? A : 0, e = v => Math.exp(-w * v); if (kind === 1) { const a = w / Math.SQRT2, s = v => v < 0 ? 0 : Math.exp(-a * v) * (Math.cos(a * v) - Math.sin(a * v)); return A * (s(t) - s(t - T)); } if (!kind) return t < 0 ? 0 : t < T ? A * e(t) : A * (e(t) - e(t - T)); const h = v => v < 0 ? e(-v) / 2 : 1 - e(v) / 2; return x - A * (h(t) - h(t - T)); }
if (typeof module !== 'undefined') module.exports = { filt, st, pr, pulse, waves, stAt };
