function supportsSVGFilters(filterId) {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  const isWebkit = /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent);
  const isFirefox = /Firefox/.test(navigator.userAgent);
  if (isWebkit || isFirefox) {
    return false;
  }

  const div = document.createElement("div");
  div.style.backdropFilter = `url(#${filterId})`;
  return div.style.backdropFilter !== "";
}

function createDisplacementMap({
  width,
  height,
  borderRadius,
  borderWidth,
  redGradId,
  blueGradId,
  brightness,
  opacity,
  blur,
  mixBlendMode,
}) {
  const edgeSize = Math.min(width, height) * (borderWidth * 0.5);

  const svgContent = `
    <svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${redGradId}" x1="100%" y1="0%" x2="0%" y2="0%">
          <stop offset="0%" stop-color="#0000"/>
          <stop offset="100%" stop-color="red"/>
        </linearGradient>
        <linearGradient id="${blueGradId}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#0000"/>
          <stop offset="100%" stop-color="blue"/>
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="${width}" height="${height}" fill="black"></rect>
      <rect x="0" y="0" width="${width}" height="${height}" rx="${borderRadius}" fill="url(#${redGradId})"></rect>
      <rect x="0" y="0" width="${width}" height="${height}" rx="${borderRadius}" fill="url(#${blueGradId})" style="mix-blend-mode:${mixBlendMode}"></rect>
      <rect x="${edgeSize}" y="${edgeSize}" width="${Math.max(0, width - edgeSize * 2)}" height="${Math.max(0, height - edgeSize * 2)}" rx="${borderRadius}" fill="hsl(0 0% ${brightness}% / ${opacity})" style="filter:blur(${blur}px)"></rect>
    </svg>
  `;

  return `data:image/svg+xml,${encodeURIComponent(svgContent)}`;
}

export function createGlassSurface(options = {}) {
  const {
    width = 200,
    height = 80,
    borderRadius = 20,
    borderWidth = 0.07,
    brightness = 50,
    opacity = 0.93,
    blur = 11,
    displace = 0,
    backgroundOpacity = 0,
    saturation = 1,
    distortionScale = -180,
    redOffset = 0,
    greenOffset = 10,
    blueOffset = 20,
    xChannel = "R",
    yChannel = "G",
    mixBlendMode = "difference",
    className = "",
    style = {},
  } = options;

  const uniqueId = `gs-${Math.random().toString(36).slice(2, 10)}`;
  const filterId = `glass-filter-${uniqueId}`;
  const redGradId = `red-grad-${uniqueId}`;
  const blueGradId = `blue-grad-${uniqueId}`;

  const root = document.createElement("div");
  root.className = `glass-surface ${className}`.trim();
  root.style.width = typeof width === "number" ? `${width}px` : width;
  root.style.height = typeof height === "number" ? `${height}px` : height;
  root.style.borderRadius = `${borderRadius}px`;
  root.style.setProperty("--glass-frost", String(backgroundOpacity));
  root.style.setProperty("--glass-saturation", String(saturation));
  root.style.setProperty("--filter-id", `url(#${filterId})`);

  Object.entries(style).forEach(([key, value]) => {
    root.style[key] = value;
  });

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "glass-surface__filter");

  const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
  const filter = document.createElementNS("http://www.w3.org/2000/svg", "filter");
  filter.setAttribute("id", filterId);
  filter.setAttribute("color-interpolation-filters", "sRGB");
  filter.setAttribute("x", "0%");
  filter.setAttribute("y", "0%");
  filter.setAttribute("width", "100%");
  filter.setAttribute("height", "100%");

  const feImage = document.createElementNS("http://www.w3.org/2000/svg", "feImage");
  feImage.setAttribute("x", "0");
  feImage.setAttribute("y", "0");
  feImage.setAttribute("width", "100%");
  feImage.setAttribute("height", "100%");
  feImage.setAttribute("preserveAspectRatio", "none");
  feImage.setAttribute("result", "map");

  const redDisplace = document.createElementNS("http://www.w3.org/2000/svg", "feDisplacementMap");
  redDisplace.setAttribute("in", "SourceGraphic");
  redDisplace.setAttribute("in2", "map");
  redDisplace.setAttribute("result", "dispRed");

  const redMatrix = document.createElementNS("http://www.w3.org/2000/svg", "feColorMatrix");
  redMatrix.setAttribute("in", "dispRed");
  redMatrix.setAttribute("type", "matrix");
  redMatrix.setAttribute("values", "1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0");
  redMatrix.setAttribute("result", "red");

  const greenDisplace = document.createElementNS("http://www.w3.org/2000/svg", "feDisplacementMap");
  greenDisplace.setAttribute("in", "SourceGraphic");
  greenDisplace.setAttribute("in2", "map");
  greenDisplace.setAttribute("result", "dispGreen");

  const greenMatrix = document.createElementNS("http://www.w3.org/2000/svg", "feColorMatrix");
  greenMatrix.setAttribute("in", "dispGreen");
  greenMatrix.setAttribute("type", "matrix");
  greenMatrix.setAttribute("values", "0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0");
  greenMatrix.setAttribute("result", "green");

  const blueDisplace = document.createElementNS("http://www.w3.org/2000/svg", "feDisplacementMap");
  blueDisplace.setAttribute("in", "SourceGraphic");
  blueDisplace.setAttribute("in2", "map");
  blueDisplace.setAttribute("result", "dispBlue");

  const blueMatrix = document.createElementNS("http://www.w3.org/2000/svg", "feColorMatrix");
  blueMatrix.setAttribute("in", "dispBlue");
  blueMatrix.setAttribute("type", "matrix");
  blueMatrix.setAttribute("values", "0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0");
  blueMatrix.setAttribute("result", "blue");

  const blendRG = document.createElementNS("http://www.w3.org/2000/svg", "feBlend");
  blendRG.setAttribute("in", "red");
  blendRG.setAttribute("in2", "green");
  blendRG.setAttribute("mode", "screen");
  blendRG.setAttribute("result", "rg");

  const blendOutput = document.createElementNS("http://www.w3.org/2000/svg", "feBlend");
  blendOutput.setAttribute("in", "rg");
  blendOutput.setAttribute("in2", "blue");
  blendOutput.setAttribute("mode", "screen");
  blendOutput.setAttribute("result", "output");

  const gaussianBlur = document.createElementNS("http://www.w3.org/2000/svg", "feGaussianBlur");
  gaussianBlur.setAttribute("in", "output");

  filter.append(feImage, redDisplace, redMatrix, greenDisplace, greenMatrix, blueDisplace, blueMatrix, blendRG, blendOutput, gaussianBlur);
  defs.appendChild(filter);
  svg.appendChild(defs);

  const content = document.createElement("div");
  content.className = "glass-surface__content";

  root.append(svg, content);

  const updateDisplacementMap = () => {
    const rect = root.getBoundingClientRect();
    const actualWidth = Math.max(1, rect.width || 400);
    const actualHeight = Math.max(1, rect.height || 200);
    feImage.setAttribute(
      "href",
      createDisplacementMap({
        width: actualWidth,
        height: actualHeight,
        borderRadius,
        borderWidth,
        redGradId,
        blueGradId,
        brightness,
        opacity,
        blur,
        mixBlendMode,
      })
    );
  };

  [
    { node: redDisplace, offset: redOffset },
    { node: greenDisplace, offset: greenOffset },
    { node: blueDisplace, offset: blueOffset },
  ].forEach(({ node, offset }) => {
    node.setAttribute("scale", String(distortionScale + offset));
    node.setAttribute("xChannelSelector", xChannel);
    node.setAttribute("yChannelSelector", yChannel);
  });

  gaussianBlur.setAttribute("stdDeviation", String(displace));

  const svgSupported = supportsSVGFilters(filterId);
  root.classList.add(svgSupported ? "glass-surface--svg" : "glass-surface--fallback");

  const resizeObserver = new ResizeObserver(() => {
    setTimeout(updateDisplacementMap, 0);
  });

  resizeObserver.observe(root);
  setTimeout(updateDisplacementMap, 0);

  return {
    element: root,
    content,
    destroy() {
      resizeObserver.disconnect();
    },
  };
}
