/* iPhone-Settings style app icon: a coloured squircle with a glass shine. */
const TINTS = {
  blue: ["#62b0ff", "#1f6fe5"],
  pink: ["#ff8aa8", "#e5306a"],
  green: ["#6fe08b", "#1fa84a"],
  orange: ["#ffb35c", "#ee7a12"],
  violet: ["#a587ff", "#5b3fa8"],
};

export default function GlassIcon({ icon: Icon, tint = "blue", size = 32 }) {
  const [light, dark] = TINTS[tint];
  return (
    <span
      className="glass-icon"
      style={{ "--c1": light, "--c2": dark, "--size": `${size}px` }}
      aria-hidden="true"
    >
      <Icon size={Math.round(size * 0.56)} strokeWidth={2.1} />
    </span>
  );
}
