const SPECS = {
  auth: {
    tile: 38,
    radius: 11,
    baseline: { left: 9, bottom: 9, right: 8, height: 1.5 },
    shadow: { left: 9, bottom: 10.5, width: 18, height: 10 },
    gnomon: { left: 8, bottom: 10.5, width: 8, height: 19 },
  },
  header: {
    tile: 26,
    radius: 8,
    baseline: { left: 6, bottom: 6, right: 5, height: 1.2 },
    shadow: { left: 6, bottom: 7.2, width: 13, height: 7 },
    gnomon: { left: 5.5, bottom: 7.2, width: 6, height: 13 },
  },
};

export function sundialMark({ variant = "auth" } = {}) {
  const s = SPECS[variant] || SPECS.auth;
  return `
    <div style="width:${s.tile}px;height:${s.tile}px;border-radius:${s.radius}px;background:#2C4E68;position:relative;overflow:hidden;flex:0 0 auto;">
      <div style="position:absolute;left:${s.baseline.left}px;bottom:${s.baseline.bottom}px;right:${s.baseline.right}px;height:${s.baseline.height}px;background:rgba(250,246,236,0.35);"></div>
      <div style="position:absolute;left:${s.shadow.left}px;bottom:${s.shadow.bottom}px;width:${s.shadow.width}px;height:${s.shadow.height}px;background:rgba(181,87,58,0.55);clip-path:polygon(0% 100%, 0% 0%, 100% 100%);"></div>
      <div style="position:absolute;left:${s.gnomon.left}px;bottom:${s.gnomon.bottom}px;width:${s.gnomon.width}px;height:${s.gnomon.height}px;background:#F5CE7A;clip-path:polygon(100% 100%, 0% 100%, 100% 0%);"></div>
    </div>
  `;
}
