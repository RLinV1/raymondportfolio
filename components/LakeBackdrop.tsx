// Stable positions and staggered phases keep the scene populated on first paint.
const motes = Array.from({ length: 36 }, (_, index) => ({
  left: `${(index * 37 + 3) % 100}%`,
  top: `${14 + ((index * index * 13 + index * 7) % 63)}%`,
  animationDelay: `-${(index * 3.7) % 12}s`,
  animationDuration: `${12 + (index % 7)}s`,
}));

export function LakeBackdrop() {
  return (
    <div className="lake-backdrop" aria-hidden="true">
      {motes.map((style, index) => (
        <span key={index} className="lake-mote" style={style} />
      ))}
      <div className="lake-world">
        <span className="lake-cat" />
        <span className="lake-ripple lake-ripple-near" />
        <span className="lake-ripple lake-ripple-middle" />
        <span className="lake-ripple lake-ripple-far" />
      </div>
    </div>
  );
}
