import React, { useEffect, useRef, useState } from 'react';

interface SilkShaderCanvasProps {
  className?: string;
  intensity?: number;
  speed?: number;
  isMobile?: boolean;
}

const VERTEX_SHADER = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif

uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_intensity;
uniform float u_speed;

// Procedural 3D Simplex-style Noise
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 0.142857142857;
  vec3  ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

// 3-octave FBM for silky fabric folds
float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.55;
  float f = 1.0;
  for (int i = 0; i < 3; i++) {
    v += a * snoise(p * f);
    f *= 2.05;
    a *= 0.48;
  }
  return v;
}

void main() {
  vec2 p = (gl_FragCoord.xy * 2.0 - u_resolution.xy) / min(u_resolution.x, u_resolution.y);

  // Soft interactive mouse push
  vec2 m = (u_mouse - 0.5) * 2.0;
  float mDist = length(p - m);
  p += (m - p) * (0.07 / (mDist * mDist + 0.45));

  // Time progression
  float t = u_time * u_speed;

  // Domain Warping for fluid silk ribbon waves
  vec3 q = vec3(p * 1.6, t * 0.35);
  float q1 = fbm(q);
  float q2 = fbm(q + vec3(4.3, 1.7, 2.1));
  vec2 warp1 = vec2(q1, q2);

  vec3 r = vec3(p * 1.35 + warp1 * 1.15, t * 0.22);
  float r1 = fbm(r + vec3(2.1, 7.3, 1.4));
  float r2 = fbm(r + vec3(5.7, 3.2, 0.9));
  vec2 warp2 = vec2(r1, r2);

  // Final noise field
  float pattern = fbm(vec3(p * 1.15 + warp2 * 1.05, t * 0.3));

  // Silk sheen calculation
  float fold = abs(pattern);
  float sheen = pow(max(0.0, 1.0 - fold), 2.2);
  float specular = pow(max(0.0, 1.0 - abs(pattern - 0.12)), 5.5);

  // Luxury Dark Gothon Color Palette
  vec3 cDeep = vec3(0.03, 0.02, 0.05);     // Deep midnight obsidian base
  vec3 cShadow = vec3(0.12, 0.04, 0.22);   // Dark royal purple shadow
  vec3 cViolet = vec3(0.42, 0.22, 0.85);   // Rich luminous violet
  vec3 cLilac = vec3(0.66, 0.52, 0.98);    // Lavender / lilac sheen
  vec3 cSheen = vec3(0.95, 0.90, 1.0);     // Pearlescent light highlight

  vec3 color = mix(cDeep, cShadow, smoothstep(-0.6, 0.0, pattern));
  color = mix(color, cViolet, smoothstep(-0.1, 0.55, pattern));
  color = mix(color, cLilac, smoothstep(0.4, 0.85, pattern));

  // Specular gleam across the folds
  color += cLilac * (sheen * 0.45);
  color += cSheen * (specular * 0.65);

  // Vignette for edge softness
  float vignette = 1.0 - smoothstep(0.75, 1.45, length(p * 0.82));
  color *= vignette;

  color *= u_intensity;

  gl_FragColor = vec4(color, 1.0);
}
`;

function createShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('Shader compile error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export const SilkShaderCanvas: React.FC<SilkShaderCanvasProps> = ({
  className = '',
  intensity = 1.0,
  speed = 0.14,
  isMobile = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [webGlSupported, setWebGlSupported] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Detect WebGL context
    const gl =
      canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        powerPreference: 'high-performance',
      }) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    if (!gl) {
      setWebGlSupported(false);
      return;
    }

    const vertexShader = createShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);

    if (!vertexShader || !fragmentShader) {
      setWebGlSupported(false);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setWebGlSupported(false);
      return;
    }

    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('Program link error:', gl.getProgramInfoLog(program));
      setWebGlSupported(false);
      return;
    }

    gl.useProgram(program);

    // Full screen quad geometry
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    const positions = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const positionLocation = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    // Uniform locations
    const uResolutionLoc = gl.getUniformLocation(program, 'u_resolution');
    const uTimeLoc = gl.getUniformLocation(program, 'u_time');
    const uMouseLoc = gl.getUniformLocation(program, 'u_mouse');
    const uIntensityLoc = gl.getUniformLocation(program, 'u_intensity');
    const uSpeedLoc = gl.getUniformLocation(program, 'u_speed');

    // Smooth cursor tracking
    let targetMouseX = 0.5;
    let targetMouseY = 0.5;
    let currentMouseX = 0.5;
    let currentMouseY = 0.5;

    const handleMouseMove = (e: MouseEvent) => {
      targetMouseX = e.clientX / window.innerWidth;
      targetMouseY = 1.0 - e.clientY / window.innerHeight;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Handle Resize & Viewport metrics
    let animationFrameId: number;
    let isVisible = true;
    let isTabActive = document.visibilityState !== 'hidden';
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resizeCanvas = () => {
      if (!canvas || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const width = Math.max(rect.width, 320);
      const height = Math.max(rect.height, 320);

      // DPR Clamp: 1.0 on mobile for low-end phone performance; 1.5 on desktop
      const dpr = isMobile ? 1.0 : Math.min(window.devicePixelRatio || 1, 1.5);
      const pixelWidth = Math.floor(width * dpr);
      const pixelHeight = Math.floor(height * dpr);

      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
        gl.viewport(0, 0, pixelWidth, pixelHeight);
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    // Visibility management
    const handleVisibilityChange = () => {
      isTabActive = document.visibilityState !== 'hidden';
      if (isTabActive && isVisible) {
        lastTime = performance.now();
        loop(lastTime);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // IntersectionObserver to pause loop when scrolled out of view
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
          if (isVisible && isTabActive) {
            lastTime = performance.now();
            loop(lastTime);
          }
        });
      },
      { threshold: 0.05 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    // Context loss & restoration
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(animationFrameId);
    };
    const handleContextRestored = () => {
      resizeCanvas();
      lastTime = performance.now();
      loop(lastTime);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', handleContextRestored, false);

    // Animation Loop
    let startTime = performance.now();
    let lastTime = startTime;

    const loop = (currentTime: number) => {
      if (!isVisible || !isTabActive) return;

      // Dampened mouse coordinates
      currentMouseX += (targetMouseX - currentMouseX) * 0.06;
      currentMouseY += (targetMouseY - currentMouseY) * 0.06;

      const elapsedSeconds = prefersReducedMotion
        ? 0.5
        : (currentTime - startTime) * 0.001;

      gl.useProgram(program);
      gl.uniform2f(uResolutionLoc, canvas.width, canvas.height);
      gl.uniform1f(uTimeLoc, elapsedSeconds);
      gl.uniform2f(uMouseLoc, currentMouseX, currentMouseY);
      gl.uniform1f(uIntensityLoc, intensity);
      gl.uniform1f(uSpeedLoc, prefersReducedMotion ? 0.02 : speed);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(loop);
      }
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', resizeCanvas);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      observer.disconnect();

      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      // Clean GPU memory
      gl.deleteBuffer(positionBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    };
  }, [intensity, speed, isMobile]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      {webGlSupported ? (
        <canvas
          ref={canvasRef}
          className="w-full h-full block object-cover will-change-transform"
        />
      ) : (
        /* Atmospheric CSS Fallback */
        <div className="w-full h-full bg-[#08080a] relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-40 animate-pulse duration-1000"
            style={{
              background:
                'radial-gradient(circle at 40% 40%, rgba(124, 92, 252, 0.45) 0%, rgba(30, 10, 60, 0.3) 50%, transparent 80%)',
            }}
          />
          <div
            className="absolute inset-0 opacity-30"
            style={{
              background:
                'radial-gradient(circle at 75% 65%, rgba(167, 139, 250, 0.35) 0%, transparent 60%)',
            }}
          />
        </div>
      )}
    </div>
  );
};
