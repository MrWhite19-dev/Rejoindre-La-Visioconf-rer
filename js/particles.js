const canvas = document.querySelector("#particle-canvas");
const stage = canvas?.parentElement;
const card = stage?.querySelector(".invite-card");

if (canvas instanceof HTMLCanvasElement && stage instanceof HTMLElement) {
  const context = canvas.getContext("2d", { alpha: true });

  if (!context) {
    throw new Error("Impossible d'initialiser le canvas des particules.");
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let particles = [];
  let frameId = 0;
  let width = 0;
  let height = 0;
  let lastFrameTime = 0;

  function createParticles() {
    const area = width * height;
    const mobile = window.matchMedia("(max-width: 600px)").matches;
    const divisor = mobile ? 19000 : 10500;
    const maximum = mobile ? 38 : 105;
    const count = Math.max(12, Math.min(maximum, Math.round(area / divisor)));
    const colors = [185, 192, 198, 270, 278];

    particles = Array.from({ length: count }, () => {
      const hue = colors[Math.floor(Math.random() * colors.length)];
      const staticParticle = reducedMotion.matches;

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.7 + Math.random() * 1.7,
        hue,
        alpha: 0.18 + Math.random() * 0.48,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.0004 + Math.random() * 0.0008,
        vx: staticParticle ? 0 : (Math.random() - 0.5) * 0.13,
        vy: staticParticle ? 0 : -0.035 - Math.random() * 0.12,
      };
    });
  }

  function resizeCanvas() {
    const bounds = stage.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    createParticles();
    drawParticles(performance.now());
  }

  function drawParticles(timestamp) {
    context.clearRect(0, 0, width, height);
    const stageBounds = stage.getBoundingClientRect();
    const cardBounds = card?.getBoundingClientRect();
    const exclusion = cardBounds
      ? {
          left: cardBounds.left - stageBounds.left - 12,
          right: cardBounds.right - stageBounds.left + 12,
          top: cardBounds.top - stageBounds.top - 12,
          bottom: cardBounds.bottom - stageBounds.top + 12,
        }
      : null;

    for (const particle of particles) {
      if (!reducedMotion.matches) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.phase += particle.twinkleSpeed * (timestamp - lastFrameTime);

        if (particle.y < -6) {
          particle.y = height + 6;
          particle.x = Math.random() * width;
        }

        if (particle.x < -6) particle.x = width + 6;
        if (particle.x > width + 6) particle.x = -6;
      }

      if (
        exclusion &&
        particle.x >= exclusion.left &&
        particle.x <= exclusion.right &&
        particle.y >= exclusion.top &&
        particle.y <= exclusion.bottom
      ) {
        continue;
      }

      const twinkle = reducedMotion.matches
        ? 1
        : 0.72 + Math.sin(particle.phase) * 0.28;
      const alpha = particle.alpha * twinkle;

      context.beginPath();
      context.fillStyle = `hsla(${particle.hue}, 95%, 73%, ${alpha})`;
      context.shadowBlur = particle.radius > 1.6 ? 9 : 5;
      context.shadowColor = `hsla(${particle.hue}, 95%, 68%, ${alpha})`;
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
    }

    context.shadowBlur = 0;
    lastFrameTime = timestamp;
  }

  function animate(timestamp) {
    drawParticles(timestamp);
    if (!reducedMotion.matches && !document.hidden) {
      frameId = window.requestAnimationFrame(animate);
    }
  }

  function startAnimation() {
    window.cancelAnimationFrame(frameId);
    if (!reducedMotion.matches && !document.hidden) {
      frameId = window.requestAnimationFrame(animate);
    } else {
      drawParticles(performance.now());
    }
  }

  const resizeObserver = new ResizeObserver(resizeCanvas);
  resizeObserver.observe(stage);
  window.addEventListener("resize", resizeCanvas, { passive: true });
  document.addEventListener("visibilitychange", startAnimation);
  reducedMotion.addEventListener("change", () => {
    createParticles();
    startAnimation();
  });

  resizeCanvas();
  startAnimation();
}
