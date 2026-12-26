// Orthographic projection of a strip with three half-twists.
// Each curve goes around twice so that both edges meet without a seam.
(() => {
  const surface = document.getElementById("surface");
  const { sin, cos, PI } = Math;
  const pitch = 0.92, yaw = 0.18, roll = 0.56;

  function point(t, width) {
    const r = 2.2 + width * cos(1.5 * t);
    const x = r * cos(t), y = r * sin(t);
    const z = width * sin(1.5 * t) + 0.78 * cos(3 * t);
    const v = y * cos(pitch) - z * sin(pitch);
    const u = x * cos(yaw) - (z * cos(pitch) + y * sin(pitch)) * sin(yaw);
    return [u * cos(roll) - v * sin(roll), u * sin(roll) + v * cos(roll)];
  }

  const count = 21, steps = 320;
  const lines = Array.from({ length: count }, (_, j) => {
    const width = 1.46 * (j + 0.5) / (count - 0.5);
    return Array.from({ length: steps }, (_, k) => point(k * 4 * PI / steps, width));
  });
  const points = lines.flat();
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const minX = Math.min(...xs), minY = Math.min(...ys);
  const w = Math.max(...xs) - minX, h = Math.max(...ys) - minY;
  const scale = Math.min(407 / w, 350 / h);
  const dx = 240 - (minX + w / 2) * scale;
  const dy = 205 - (minY + h / 2) * scale;
  const fragment = document.createDocumentFragment();

  for (const line of lines) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const coords = line.map(([x, y]) =>
      (x * scale + dx).toFixed(2) + "," + (y * scale + dy).toFixed(2)
    );
    path.setAttribute("d", "M" + coords.join(" ") + "Z");
    fragment.append(path);
  }
  surface.append(fragment);
})();
