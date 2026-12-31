export default function SkillMark({ index }: { index: number }) {
  const kind = index % 4;
  return <svg className="skill-mark" aria-hidden="true" width="80" height="80" viewBox="0 0 90 90"
    fill="none" stroke="currentColor" strokeWidth="1.25">
    {Array.from({ length: 13 }, (_, i) => {
      switch (kind) {
        case 0: return <ellipse key={i} cx="45" cy="45" rx="39" ry="15" transform={`rotate(${i * 14} 45 45)`} />;
        case 1: return <circle key={i} cx={30 + i * 2.5} cy={57 - i * 2} r={25 - i * .45} />;
        case 2: return <rect key={i} x={8 + i * 2.5} y={18 - i} width="43" height="64" rx="8"
          transform="rotate(15 45 45)" />;
        default: return <path key={i} d={`M3 ${28 + i * 3} C30 ${-42 + i * 10} 60 ${132 - i * 10} 87 ${62 - i * 3}`} />;
      }
    })}
  </svg>;
}
