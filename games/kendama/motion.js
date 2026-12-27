// Portrait play. No sensor access until start() runs in a trusted click handler.
;(() => {
  'use strict';
  const G = 9.80665, DEG = 180 / Math.PI;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const finite = Number.isFinite;
  const noop = () => {};
  const axis = (a, dead) => Math.sign(a) * clamp((Math.abs(a) - dead) / (25 - dead), 0, 1);
  const vector = a => a && finite(a.y)
    ? [finite(a.x) ? a.x : 0, a.y, finite(a.z) ? a.z : 0] : null;
  const dot = (a,b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const xyz = (v,s=1) => ({ x:v[0]*s, y:v[1]*s, z:v[2]*s });
  // Smooth on the unit sphere. A component-wise low-pass filter gets stuck
  // when the previous and next vectors are exactly 180 degrees apart.
  function turn(from,to,k) {
    const c = clamp(dot(from,to),-1,1);
    if (c > .99999999) return to.slice();
    const a = Math.acos(c)*k;
    let tangent = to.map((v,i) => v - from[i]*c);
    if (Math.hypot(...tangent) < 1e-6)
      tangent = Math.abs(from[2]) < .8 ? [-from[1],from[0],0] : [from[2],0,-from[0]];
    const s = Math.sin(a)/Math.hypot(...tangent);
    return from.map((v,i) => v*Math.cos(a) + tangent[i]*s);
  }

  class KMotion {
    constructor({ onThrow = noop, onTilt = noop, onStatus = noop } = {}) {
      Object.assign(this, { onThrow, onTilt, onStatus });
      this.sensitivity = 1;
      this.armed = true;
      this.session = 0;
      this._sample = this._sample.bind(this);
      this._orient = this._orient.bind(this);
      this._reset = this._reset.bind(this);
      this.polarity = 0;
    }

    async start() {
      this.stop();
      const session = this.session;
      const fail = reason => {
        if (session === this.session) this.onStatus(reason);
        return false;
      };
      if (globalThis.isSecureContext === false) return fail('insecure');
      const api = globalThis.DeviceMotionEvent;
      if (!api) return fail('unavailable');
      this.onStatus('waiting');
      try {
        if (typeof api.requestPermission === 'function') {
          if (await api.requestPermission() !== 'granted') return fail('denied');
        }
      } catch (_) {
        return fail('denied');
      }
      // A later stop()/start() overrides even a permission sheet still on screen.
      if (session !== this.session) return false;
      this._reset();
      this.ready = false;
      this.timer = setTimeout(() => {
        if (!this.ready && session === this.session) this.onStatus('timeout');
      }, 2800);
      globalThis.addEventListener('devicemotion', this._sample);
      globalThis.addEventListener('deviceorientation', this._orient);
      document.addEventListener('visibilitychange', this._reset);
      return true;
    }

    stop() {
      this.session++;
      clearTimeout(this.timer);
      globalThis.removeEventListener('devicemotion', this._sample);
      globalThis.removeEventListener('deviceorientation', this._orient);
      document.removeEventListener('visibilitychange', this._reset);
      this.ready = false;
    }

    arm(enabled) {
      this.armed = !!enabled;
      if (!this.armed) {
        this.lift = null;
        this.twist = null;
      }
    }

    _reset() {
      this.last = null;
      this.elapsed = 0;
      // Preserve polarity through tab switches and long gaps, even upside down.
      this.up = this.up || [0, 1, 0];
      this.hasUp = false;
      this.orientation = null;
      this.accel = [0, 0, 0];
      this.neutralPitch = null;
      this.lift = this.twist = null;
      this.unlock = 0;
      this.quiet = 0;
      this.locked = true;
    }

    _orient(event) {
      if (document.hidden || !finite(event.beta) || !finite(event.gamma)) return;
      // Third row of the W3C Z-X-Y rotation matrix, independent of compass data.
      const b=event.beta/DEG, g=event.gamma/DEG;
      this.orientation = [-Math.cos(b)*Math.sin(g),Math.sin(b),Math.cos(b)*Math.cos(g)];
      this.orientationTime = this.elapsed;
    }

    _sample(event) {
      if (document.hidden) return;
      const raw = vector(event.accelerationIncludingGravity);
      const linear = vector(event.acceleration);
      if (!linear && (!raw || (!this.polarity && Math.hypot(...raw) < 1))) return;
      const t = finite(event.timeStamp) ? event.timeStamp : performance.now();
      if (this.last !== null && t - this.last > 500) this._reset();
      const ms = this.last !== null ? t - this.last : 0;
      const dt = clamp(ms > 1 ? ms : (event.interval > 1 ? event.interval : 16.67), 4, 80) / 1000;
      this.last = t;
      this.elapsed += dt;

      // The difference cancels the hand's linear acceleration during a throw.
      // If the accelerometer saturates or samples arrive out of sync, retain
      // the last good direction instead of treating a jolt as a rotation.
      const ref = this.elapsed - this.orientationTime < .15 ? this.orientation : null;
      const diff = raw && raw.map((v,i) => v - (linear?.[i] || 0));
      const mag = diff ? Math.hypot(...diff) : 0;
      const fused = linear && Math.hypot(...linear) > .01;
      const good = Math.abs(mag - G) < (fused ? 1.25 : .95);
      if (good && (!this.polarity || (!this.ready && ref))) {
        // Initial sign from orientation if available. Otherwise assume the
        // starting posture is upright or face up, as in the start prompt.
        const refDot = ref ? dot(ref,diff) : 0;
        if (Math.abs(refDot) > .85*G) {
          const sign = Math.sign(refDot);
          if (sign !== this.polarity) this.hasUp = false;
          this.polarity = sign;
        } else if (!this.polarity) {
          const fallback = /iPhone|iPad|iPod/.test(globalThis.navigator?.userAgent || '') ? -1 : 1;
          this.polarity = Math.abs(diff[1]) > 2 ? Math.sign(diff[1]) :
            Math.abs(diff[2]) > 4 ? Math.sign(diff[2]) : fallback;
        }
      }
      const sign = this.polarity || 1;
      const target = good ? diff.map(v => sign*v/mag) : ref;
      if (target) {
        const k = 1 - Math.exp(-dt / (linear || ref ? .045 : .072));
        this.up = this.hasUp ? turn(this.up,target,k) : target.slice();
        this.hasUp = true;
      }
      const n = this.up;
      const pitch = Math.asin(clamp(n[2], -1, 1)) * DEG;
      if (n[1] > .42 && (this.neutralPitch === null || this.elapsed < .16)) this.neutralPitch = pitch;
      const x = axis(-Math.atan2(n[0], Math.max(.4, n[1])) * DEG, 2.5) || 0;
      const y = axis(pitch - (this.neutralPitch ?? pitch), 3.5) || 0;
      // Subtract gravity in the instantaneous frame, never the lagged render
      // frame. Pure rotation then creates no synthetic hand acceleration.
      const support = target || n;
      let hand = [0,0,0];
      if (fused) hand = linear.map(v => sign*v);
      else if (raw && this.polarity) hand = raw.map((v,i) => sign*v - G*support[i]);
      const k = 1 - Math.exp(-dt / .025);
      for (let i=0; i<3; i++) this.accel[i] += k*(hand[i]-this.accel[i]);
      this.onTilt({ x, y, gravity: xyz(n,-1), accel: xyz(this.accel) });
      let force = dot(hand,support);
      // Upward hand acceleration also increases total accelerometer magnitude.
      // Reject lag from the fused linear sensor while rolling the phone.
      if (raw && force > 0 && Math.abs(Math.hypot(...raw)-G) < .65) force = 0;
      const accel = force * clamp(finite(this.sensitivity) ? this.sensitivity : 1, .3, 3);
      if (this.locked) {
        this.quiet = Math.abs(force) < 1.4 ? this.quiet + dt : 0;
        if (this.elapsed < Math.max(.16, this.unlock) || this.quiet < .08) return;
        this.locked = false;
        if (!this.ready) {
          this.ready = true;
          clearTimeout(this.timer);
          this.onStatus('ready');
        }
      }
      if (!this.armed) return;

      // In DeviceMotionEvent (unlike DeviceOrientationEvent), beta is the Y rate.
      // A short wrist twist can lead the upward stroke by a fraction of a second.
      const rate = event.rotationRate?.beta;
      if (this.twist && this.elapsed - this.twist.start > .4) this.twist = null;
      if (finite(rate) && Math.abs(rate) >= 42) {
        if (!this.twist) this.twist = { start: this.elapsed, angle: 0, peak: 0, sign: 0 };
        const twist = this.twist;
        twist.angle += clamp(rate, -460, 460) * dt;
        twist.peak = Math.max(twist.peak, Math.abs(rate));
        if (!twist.sign && Math.abs(twist.angle) >= 12 && twist.peak >= 87) {
          twist.sign = Math.sign(twist.angle);
        }
      }

      // Integrate the leading positive impulse. Reject a single impact sample.
      if (!this.lift) {
        if (accel < 1.6) return;
        this.lift = { peak: 0, area: 0, age: 0, count: 0, lateral: 0 };
      }
      const lift = this.lift;
      lift.age += dt;
      lift.peak = Math.max(lift.peak, accel);
      lift.area += Math.max(0, accel) * dt;
      // The stroke across the gravity axis distinguishes a diagonal toss
      // from lifting straight up with a tilted handset.
      lift.lateral += (hand[0]*support[1] - hand[1]*support[0])*dt;
      if (accel > 1) lift.count++;
      if (lift.age < .098 && accel > lift.peak * .36) return;
      this.lift = null;
      if (lift.area < .065 || lift.count < 2) return;
      const intensity = .55 * lift.peak + .45 * lift.area / Math.max(.095, lift.age);
      const power = clamp(1 - Math.exp((1 - intensity) / 4.9), .04, 1);
      const spin = this.twist?.sign || 0;
      this.twist = null;
      this.unlock = this.elapsed + .46;
      this.quiet = 0;
      this.locked = true;
      const lateral=clamp(lift.lateral/Math.max(.12,lift.area),-1,1);
      this.onThrow({ power, side: x, lateral, spin, swing: spin !== 0 });
    }
  }
  globalThis.KMotion = KMotion;
})();
