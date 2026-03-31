const imageSources = [
  {
    src: "./card-1.svg",
    label: "Tequila Identity",
    wide: false,
  },
  {
    src: "./card-2.svg",
    label: "Mood Packaging",
    wide: false,
  },
  {
    src: "./card-3.svg",
    label: "Culture Product",
    wide: true,
  },
  {
    src: "./card-4.svg",
    label: "Editorial Still",
    wide: true,
  },
];

const cardLayouts = [
  { x: -120, y: 36, rotate: -10 },
  { x: 40, y: -52, rotate: 8 },
  { x: 120, y: 16, rotate: -5 },
  { x: -36, y: -18, rotate: 6 },
];

document.addEventListener("DOMContentLoaded", function () {
  const hero = document.getElementById("center");
  const trailLayer = document.querySelector(".trail-layer");
  const glow = document.querySelector(".cursor-glow");
  let imageIndex = 0;
  let layoutIndex = 0;
  let lastSwapPoint = null;
  let canSwap = true;
  let hideTimeout = null;
  let glowTargetX = window.innerWidth / 2;
  let glowTargetY = window.innerHeight / 2;
  let glowX = glowTargetX;
  let glowY = glowTargetY;
  let targetCardX = window.innerWidth / 2;
  let targetCardY = window.innerHeight / 2;
  let currentCardX = targetCardX;
  let currentCardY = targetCardY;

  if (!hero || !trailLayer || !glow) {
    return;
  }

  const card = document.createElement("article");
  const image = document.createElement("img");
  const metaBar = document.createElement("div");
  const indexText = document.createElement("span");
  const labelText = document.createElement("span");

  card.className = "imagediv";
  image.alt = "Floating showcase card";
  image.loading = "eager";
  image.decoding = "async";
  metaBar.className = "imagediv__meta";
  metaBar.appendChild(indexText);
  metaBar.appendChild(labelText);
  card.appendChild(image);
  card.appendChild(metaBar);
  trailLayer.appendChild(card);

  function animateGlow() {
    glowX += (glowTargetX - glowX) * 0.12;
    glowY += (glowTargetY - glowY) * 0.12;
    glow.style.transform = `translate(${glowX}px, ${glowY}px) translate(-50%, -50%)`;
    window.requestAnimationFrame(animateGlow);
  }

  function animateCardPosition() {
    currentCardX += (targetCardX - currentCardX) * 0.18;
    currentCardY += (targetCardY - currentCardY) * 0.18;

    card.style.left = `${currentCardX}px`;
    card.style.top = `${currentCardY}px`;

    window.requestAnimationFrame(animateCardPosition);
  }

  function getBounds(meta) {
    return meta.wide
      ? { width: 220, height: 178 }
      : { width: 250, height: 320 };
  }

  function placeCard(event, meta, layout) {
    const heroRect = hero.getBoundingClientRect();
    const bounds = getBounds(meta);
    const x = Math.min(
      Math.max(event.clientX - heroRect.left + layout.x, bounds.width / 2 + 36),
      heroRect.width - bounds.width / 2 - 36
    );
    const y = Math.min(
      Math.max(event.clientY - heroRect.top + layout.y, bounds.height / 2 + 54),
      heroRect.height - bounds.height / 2 - 54
    );

    targetCardX = x;
    targetCardY = y;
    card.style.setProperty("--rotation", `${layout.rotate}deg`);
  }

  function showCard(event) {
    const meta = imageSources[imageIndex % imageSources.length];
    const layout = cardLayouts[layoutIndex % cardLayouts.length];

    card.className = meta.wide ? "imagediv card-wide" : "imagediv";
    placeCard(event, meta, layout);

    indexText.textContent = `0${(imageIndex % imageSources.length) + 1}`;
    labelText.textContent = meta.label;
    image.src = meta.src;

    card.classList.remove("is-jumping");
    void card.offsetWidth;
    card.classList.add("is-visible", "is-jumping");

    imageIndex += 1;
    layoutIndex += 1;
  }

  function trySwap(event) {
    if (!lastSwapPoint) {
      showCard(event);
      lastSwapPoint = {
        x: event.clientX,
        y: event.clientY,
      };
      canSwap = false;

      window.setTimeout(function () {
        canSwap = true;
      }, 130);

      return;
    }

    const distance = Math.hypot(
      event.clientX - lastSwapPoint.x,
      event.clientY - lastSwapPoint.y
    );

    if (!canSwap || distance < 90) {
      return;
    }

    showCard(event);
    lastSwapPoint = {
      x: event.clientX,
      y: event.clientY,
    };
    canSwap = false;

    window.setTimeout(function () {
      canSwap = true;
    }, 130);
  }

  hero.addEventListener(
    "mousemove",
    function (event) {
      if (hideTimeout) {
        clearTimeout(hideTimeout);
        hideTimeout = null;
      }

      glowTargetX = event.clientX;
      glowTargetY = event.clientY;
      trySwap(event);
    },
    { passive: true }
  );

  hero.addEventListener("mouseleave", function () {
    hideTimeout = window.setTimeout(function () {
      card.classList.remove("is-visible", "is-jumping");
      lastSwapPoint = null;
      canSwap = true;
      hideTimeout = null;
    }, 220);
  });

  window.requestAnimationFrame(animateGlow);
  window.requestAnimationFrame(animateCardPosition);
});
