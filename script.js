import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.179.0/build/three.module.js";
import { initSplashCursor } from "./splash-cursor.js";
import { createGlassSurface } from "./glass-surface.js";

const canvas = document.querySelector("#bg");
const splashCursorCanvas = document.getElementById("splashCursor");
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true,
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
renderer.setSize(window.innerWidth, window.innerHeight);

camera.position.set(0, 0, 8.5);

const rootGroup = new THREE.Group();
rootGroup.position.z = -1.2;
scene.add(rootGroup);

const ambientLight = new THREE.AmbientLight(0xbfeaff, 0.7);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0x6fe9ff, 1.8, 30);
pointLight.position.set(4, 4, 5);
scene.add(pointLight);

const secondaryLight = new THREE.PointLight(0x5a8bff, 1.0, 28);
secondaryLight.position.set(-4, -2, 4);
scene.add(secondaryLight);

const geometry = new THREE.IcosahedronGeometry(1.5, 1);
const wireMaterial = new THREE.MeshStandardMaterial({
  color: 0x7fe8ff,
  emissive: 0x2d8bff,
  emissiveIntensity: 0.25,
  metalness: 0.7,
  roughness: 0.25,
  wireframe: true,
  transparent: true,
  opacity: 0.35,
});

const core = new THREE.Mesh(geometry, wireMaterial);
rootGroup.add(core);

const innerGeometry = new THREE.OctahedronGeometry(0.8, 0);
const innerMaterial = new THREE.MeshStandardMaterial({
  color: 0x87ddff,
  emissive: 0x4e7dff,
  emissiveIntensity: 0.35,
  metalness: 0.5,
  roughness: 0.2,
  transparent: true,
  opacity: 0.45,
});

const innerCore = new THREE.Mesh(innerGeometry, innerMaterial);
innerCore.scale.set(1.15, 1.15, 1.15);
rootGroup.add(innerCore);

const ringGeometry = new THREE.TorusGeometry(2.5, 0.03, 16, 180);
const ringMaterial = new THREE.MeshBasicMaterial({
  color: 0x8ac8ff,
  transparent: true,
  opacity: 0.22,
});

const ringA = new THREE.Mesh(ringGeometry, ringMaterial);
ringA.rotation.x = Math.PI / 2.5;
ringA.rotation.y = Math.PI / 5;
rootGroup.add(ringA);

const ringB = new THREE.Mesh(ringGeometry, ringMaterial.clone());
ringB.material.opacity = 0.15;
ringB.rotation.y = Math.PI / 3;
ringB.rotation.z = Math.PI / 2;
rootGroup.add(ringB);

const particleCount = window.innerWidth < 768 ? 350 : 900;
const particlesGeometry = new THREE.BufferGeometry();
const positions = new Float32Array(particleCount * 3);

for (let i = 0; i < particleCount * 3; i += 3) {
  positions[i] = (Math.random() - 0.5) * 14;
  positions[i + 1] = (Math.random() - 0.5) * 12;
  positions[i + 2] = (Math.random() - 0.5) * 12;
}

particlesGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

const particlesMaterial = new THREE.PointsMaterial({
  color: 0xb9eaff,
  size: 0.03,
  transparent: true,
  opacity: 0.9,
  depthWrite: false,
});

const particles = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particles);

const pointer = { x: 0, y: 0 };
window.addEventListener("pointermove", (event) => {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

function animate() {
  requestAnimationFrame(animate);

  const time = performance.now() * 0.0006;
  rootGroup.rotation.x += 0.0035;
  rootGroup.rotation.y += 0.0045;
  rootGroup.position.x = pointer.x * 0.9;
  rootGroup.position.y = pointer.y * 0.7;

  innerCore.rotation.x = time * 4;
  innerCore.rotation.y = time * 5;
  core.rotation.z = time * 2.5;
  ringA.rotation.z += 0.004;
  ringB.rotation.x -= 0.003;
  particles.rotation.y += 0.0007;
  particles.rotation.x += 0.0004;

  renderer.render(scene, camera);
}

animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const revealElements = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
      }
    });
  },
  { threshold: 0.16 }
);

revealElements.forEach((element) => revealObserver.observe(element));

const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const resumeDownloadBtn = document.getElementById("resumeDownloadBtn");
const educationCards = document.querySelectorAll("#education .timeline-content");

educationCards.forEach((card) => {
  const cardRect = card.getBoundingClientRect();
  const cardHeight = Math.max(120, Math.ceil(cardRect.height));

  const educationGlassSurface = createGlassSurface({
    width: "100%",
    height: cardHeight,
    borderRadius: 20,
    borderWidth: 0.08,
    brightness: 56,
    opacity: 0.9,
    blur: 10,
    displace: 0.25,
    backgroundOpacity: 0.08,
    saturation: 1.35,
    distortionScale: -138,
    redOffset: 3,
    greenOffset: 11,
    blueOffset: 18,
    mixBlendMode: "screen",
    className: "timeline-content glass-card education-glass-surface",
  });

  while (card.firstChild) {
    educationGlassSurface.content.appendChild(card.firstChild);
  }

  card.replaceWith(educationGlassSurface.element);
});

if (contactForm && formStatus) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const name = formData.get("name")?.toString().trim();

    formStatus.textContent = name
      ? `Thank you, ${name}. Your message has been drafted for PRAVEEN.`
      : "Thank you. Your message has been drafted for PRAVEEN.";

    contactForm.reset();
  });
}

if (resumeDownloadBtn instanceof HTMLAnchorElement) {
  resumeDownloadBtn.addEventListener("click", (event) => {
    event.preventDefault();

    const resumeUrl = resumeDownloadBtn.getAttribute("href");
    if (!resumeUrl) {
      return;
    }

    const tempLink = document.createElement("a");
    tempLink.href = resumeUrl;
    tempLink.download = resumeDownloadBtn.getAttribute("download") || "PRAVEEN-Resume.pdf";
    tempLink.style.display = "none";
    document.body.appendChild(tempLink);
    tempLink.click();
    tempLink.remove();
  });
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
if (prefersReducedMotion.matches) {
  renderer.setAnimationLoop(null);
  rootGroup.rotation.x = 0.3;
  rootGroup.rotation.y = 0.8;
}

if (splashCursorCanvas instanceof HTMLCanvasElement) {
  initSplashCursor(splashCursorCanvas, {
    SIM_RESOLUTION: 128,
    DYE_RESOLUTION: 1440,
    CAPTURE_RESOLUTION: 512,
    DENSITY_DISSIPATION: 3.5,
    VELOCITY_DISSIPATION: 2,
    PRESSURE: 0.1,
    PRESSURE_ITERATIONS: 20,
    CURL: 3,
    SPLAT_RADIUS: 0.2,
    SPLAT_FORCE: 6000,
    SHADING: true,
    COLOR_UPDATE_SPEED: 10,
    RAINBOW_MODE: true,
    COLOR: "#ff0000",
    BACK_COLOR: { r: 0.5, g: 0, b: 0 },
    TRANSPARENT: true,
  });
}

function hexToRgb(hex) {
  const clean = String(hex).replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return null;
  }

  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function mixRgb(from, to, amount) {
  return {
    r: Math.round(from.r + (to.r - from.r) * amount),
    g: Math.round(from.g + (to.g - from.g) * amount),
    b: Math.round(from.b + (to.b - from.b) * amount),
  };
}

function rgbToCss(rgb) {
  return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3;
}

function resolveFontSize(value, container, fontWeight, fontFamily) {
  if (typeof value === "number") {
    return value;
  }

  const probe = document.createElement("span");
  probe.textContent = "M";
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  probe.style.pointerEvents = "none";
  probe.style.fontSize = value;
  probe.style.fontWeight = String(fontWeight);
  probe.style.fontFamily = fontFamily;
  container.appendChild(probe);
  const size = parseFloat(window.getComputedStyle(probe).fontSize) || 96;
  probe.remove();
  return size;
}

function waitForFonts(font) {
  if (!("fonts" in document)) {
    return Promise.resolve();
  }

  return document.fonts
    .load(font)
    .catch(() => undefined)
    .then(() => document.fonts.ready);
}

function createParticleText(config) {
  const {
    container,
    canvas,
    text,
    particleSize = 2.2,
    density = 4,
    color = "#f8fafc",
    highlightColor = "#8b5cf6",
    scatter = 190,
    gatherDuration = 1600,
    stagger = 420,
    pointerRepel = 42,
    repelRadius = 120,
    idleDrift = 0.8,
    fontSize = "clamp(3.5rem, 13vw, 9rem)",
    fontWeight = 800,
    fontFamily = "inherit",
    glow = true,
    trigger = "mount",
  } = config;

  if (!container || !canvas) {
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  let particles = [];
  let animationFrame = null;
  let resizeFrame = null;
  let buildId = 0;
  let gathering = false;
  let gatherStart = 0;
  let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;

  const particlePointer = {
    active: false,
    x: 0,
    y: 0,
    smoothX: 0,
    smoothY: 0,
  };

  const drawParticle = (particle) => {
    const size = particle.size;
    ctx.fillStyle = particle.color;

    if (size <= 2.1) {
      ctx.fillRect(particle.x - size / 2, particle.y - size / 2, size, size);
      return;
    }

    ctx.beginPath();
    ctx.arc(particle.x, particle.y, size / 2, 0, Math.PI * 2);
    ctx.fill();
  };

  const startGather = (fromScatter = true) => {
    if (!particles.length) {
      return;
    }

    const now = performance.now();
    const spread = reducedMotion ? 0 : scatter;

    particles.forEach((particle) => {
      if (fromScatter) {
        const angle = particle.seed * Math.PI * 2;
        const distance = spread * (0.35 + particle.depth * 0.75);
        particle.x = particle.targetX + Math.cos(angle) * distance + (particle.depth - 0.5) * spread * 0.55;
        particle.y = particle.targetY + Math.sin(angle) * distance + (particle.seed - 0.5) * spread * 0.55;
      }

      particle.startX = particle.x;
      particle.startY = particle.y;
      particle.delay = reducedMotion ? 0 : particle.seed * stagger;
    });

    gatherStart = now;
    gathering = true;
  };

  const render = (now) => {
    ctx.clearRect(0, 0, width, height);

    if (glow && !reducedMotion) {
      ctx.shadowBlur = particleSize * 3;
      ctx.shadowColor = highlightColor;
    } else {
      ctx.shadowBlur = 0;
    }

    particlePointer.smoothX += (particlePointer.x - particlePointer.smoothX) * 0.18;
    particlePointer.smoothY += (particlePointer.y - particlePointer.smoothY) * 0.18;

    let complete = true;

    particles.forEach((particle) => {
      let baseX = particle.targetX;
      let baseY = particle.targetY;
      let progress = 1;

      if (gathering) {
        const local = (now - gatherStart - particle.delay) / Math.max(1, reducedMotion ? 1 : gatherDuration);
        progress = clamp(local, 0, 1);
        const eased = easeOutCubic(progress);
        baseX = particle.startX + (particle.targetX - particle.startX) * eased;
        baseY = particle.startY + (particle.targetY - particle.startY) * eased;
        if (progress < 1) {
          complete = false;
        }
      } else if (!reducedMotion && idleDrift > 0) {
        const driftTime = now * 0.001;
        baseX += Math.sin(driftTime * 0.9 + particle.seed * 10) * idleDrift * particle.depth;
        baseY += Math.cos(driftTime * 0.75 + particle.depth * 10) * idleDrift * particle.depth;
      }

      if (particlePointer.active && !reducedMotion && pointerRepel > 0 && repelRadius > 0) {
        const dx = baseX - particlePointer.smoothX;
        const dy = baseY - particlePointer.smoothY;
        const distance = Math.hypot(dx, dy);

        if (distance > 0 && distance < repelRadius) {
          const force = (1 - distance / repelRadius) ** 2 * pointerRepel;
          baseX += (dx / distance) * force;
          baseY += (dy / distance) * force;
        }
      }

      const follow = reducedMotion ? 1 : 0.22;
      particle.x += (baseX - particle.x) * follow;
      particle.y += (baseY - particle.y) * follow;

      ctx.globalAlpha = clamp(0.35 + progress * 0.65, 0, 1);
      drawParticle(particle);
    });

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    if (gathering && complete) {
      gathering = false;
    }

    animationFrame = window.requestAnimationFrame(render);
  };

  const ensureRenderLoop = () => {
    if (animationFrame === null) {
      animationFrame = window.requestAnimationFrame(render);
    }
  };

  const sampleText = async () => {
    const currentBuild = ++buildId;
    const rect = container.getBoundingClientRect();
    width = Math.floor(rect.width);
    height = Math.floor(rect.height);

    if (width <= 0 || height <= 0) {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const computed = window.getComputedStyle(container);
    const resolvedFamily = fontFamily === "inherit" ? computed.fontFamily || "sans-serif" : fontFamily;
    let resolvedSize = resolveFontSize(fontSize, container, fontWeight, resolvedFamily);
    let font = `${fontWeight} ${resolvedSize}px ${resolvedFamily}`;

    await waitForFonts(font);
    if (currentBuild !== buildId) {
      return;
    }

    const offscreen = document.createElement("canvas");
    const offCtx = offscreen.getContext("2d", { willReadFrequently: true });
    if (!offCtx) {
      return;
    }

    const content = String(text || " ");
    const maxTextWidth = width * 0.92;
    offCtx.font = font;
    let metrics = offCtx.measureText(content);
    const measuredWidth = Math.max(1, metrics.width);

    if (measuredWidth > maxTextWidth) {
      resolvedSize = Math.max(18, resolvedSize * (maxTextWidth / measuredWidth));
      font = `${fontWeight} ${resolvedSize}px ${resolvedFamily}`;
      await waitForFonts(font);
      if (currentBuild !== buildId) {
        return;
      }

      offCtx.font = font;
      metrics = offCtx.measureText(content);
    }

    const left = Math.ceil(metrics.actualBoundingBoxLeft || 0);
    const right = Math.ceil(metrics.actualBoundingBoxRight || metrics.width);
    const ascent = Math.ceil(metrics.actualBoundingBoxAscent || resolvedSize * 0.78);
    const descent = Math.ceil(metrics.actualBoundingBoxDescent || resolvedSize * 0.22);
    const padding = Math.max(12, Math.ceil(resolvedSize * 0.08));
    const textWidth = Math.max(1, left + right);
    const textHeight = Math.max(1, ascent + descent);

    offscreen.width = textWidth + padding * 2;
    offscreen.height = textHeight + padding * 2;
    offCtx.clearRect(0, 0, offscreen.width, offscreen.height);
    offCtx.font = font;
    offCtx.textAlign = "left";
    offCtx.textBaseline = "alphabetic";
    offCtx.fillStyle = "#ffffff";
    offCtx.fillText(content, padding - left, padding + ascent);

    const imageData = offCtx.getImageData(0, 0, offscreen.width, offscreen.height);
    const targets = [];
    const step = Math.max(2, Math.floor(density));

    for (let y = 0; y < offscreen.height; y += step) {
      for (let x = 0; x < offscreen.width; x += step) {
        const alpha = imageData.data[(y * offscreen.width + x) * 4 + 3];
        if (alpha > 40) {
          targets.push({
            x: width / 2 - offscreen.width / 2 + x,
            y: height / 2 - offscreen.height / 2 + y,
            alpha: alpha / 255,
          });
        }
      }
    }

    const maxParticles = Math.max(900, Math.min(5200, Math.floor((width * height) / 90)));
    const stride = Math.max(1, Math.ceil(targets.length / maxParticles));
    const baseRgb = hexToRgb(color);
    const highlightRgb = hexToRgb(highlightColor);
    const selected = targets.filter((_, index) => index % stride === 0);

    particles = selected.map((target, index) => {
      const seed = ((index * 9301 + 49297) % 233280) / 233280;
      const depth = 0.45 + (((index * 233 + 97) % 1000) / 1000) * 0.9;
      const blend = baseRgb && highlightRgb
        ? clamp(target.x / Math.max(1, width) + (seed - 0.5) * 0.35, 0, 1)
        : 0;
      const particleColor = baseRgb && highlightRgb
        ? rgbToCss(mixRgb(baseRgb, highlightRgb, blend))
        : color;
      const angle = seed * Math.PI * 2;
      const distance = (reducedMotion ? 0 : scatter) * (0.35 + depth * 0.75);
      const startX = target.x + Math.cos(angle) * distance + (seed - 0.5) * scatter * 0.45;
      const startY = target.y + Math.sin(angle) * distance + (depth - 0.9) * scatter * 0.45;

      return {
        x: reducedMotion ? target.x : startX,
        y: reducedMotion ? target.y : startY,
        startX,
        startY,
        targetX: target.x,
        targetY: target.y,
        size: Math.max(0.6, particleSize * (0.75 + target.alpha * 0.45)),
        color: particleColor,
        seed,
        depth,
        delay: seed * stagger,
      };
    });

    particlePointer.x = width / 2;
    particlePointer.y = height / 2;
    particlePointer.smoothX = particlePointer.x;
    particlePointer.smoothY = particlePointer.y;

    if (reducedMotion) {
      particles.forEach((particle) => {
        particle.x = particle.targetX;
        particle.y = particle.targetY;
        particle.startX = particle.targetX;
        particle.startY = particle.targetY;
        particle.delay = 0;
      });
      gathering = false;
    } else {
      startGather(false);
    }

    ensureRenderLoop();
  };

  const queueSample = () => {
    if (resizeFrame !== null) {
      window.cancelAnimationFrame(resizeFrame);
    }
    resizeFrame = window.requestAnimationFrame(sampleText);
  };

  const handlePointerMove = (event) => {
    const rect = canvas.getBoundingClientRect();
    particlePointer.x = event.clientX - rect.left;
    particlePointer.y = event.clientY - rect.top;
    particlePointer.active = true;
  };

  const handlePointerLeave = () => {
    particlePointer.active = false;
  };

  const handlePointerEnter = (event) => {
    handlePointerMove(event);
    if (trigger === "hover") {
      startGather(true);
    }
  };

  const handleClick = () => {
    if (trigger === "click") {
      startGather(true);
    }
  };

  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const handleReduceMotionChange = (event) => {
    reducedMotion = event.matches;
    sampleText();
  };

  reduceMotionQuery.addEventListener("change", handleReduceMotionChange);
  canvas.addEventListener("pointerenter", handlePointerEnter);
  canvas.addEventListener("pointermove", handlePointerMove);
  canvas.addEventListener("pointerleave", handlePointerLeave);
  canvas.addEventListener("click", handleClick);

  const resizeObserver = new ResizeObserver(queueSample);
  resizeObserver.observe(container);
  sampleText();

  return {
    destroy() {
      buildId += 1;
      resizeObserver.disconnect();
      reduceMotionQuery.removeEventListener("change", handleReduceMotionChange);
      canvas.removeEventListener("pointerenter", handlePointerEnter);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
      canvas.removeEventListener("click", handleClick);

      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
      }

      if (resizeFrame !== null) {
        window.cancelAnimationFrame(resizeFrame);
      }
    },
  };
}

const particleTextHost = document.getElementById("particleText");
const particleTextCanvas = document.getElementById("particleTextCanvas");

if (particleTextHost && particleTextCanvas) {
  createParticleText({
    container: particleTextHost,
    canvas: particleTextCanvas,
    text: "PRAVEEN",
    particleSize: 2.2,
    density: 4,
    color: "#f8fafc",
    highlightColor: "#68c3ff",
    scatter: 190,
    gatherDuration: 1600,
    stagger: 420,
    pointerRepel: 42,
    repelRadius: 120,
    idleDrift: 0.8,
    trigger: "mount",
    fontSize: "clamp(3.5rem, 13vw, 9rem)",
    fontWeight: 800,
    fontFamily: "inherit",
    glow: true,
  });
}

