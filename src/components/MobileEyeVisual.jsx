export default function MobileEyeVisual() {
  return (
    <div
      className="relative flex items-center justify-center w-full h-[220px] sm:h-[290px] lg:h-[500px]"
      aria-hidden="true"
    >
      <div className="relative w-40 h-40 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border border-[#F32E35]/40" />
        <div className="absolute inset-3 rounded-full border border-dashed border-[#4E50DE]/70" />

        <svg viewBox="0 0 180 120" className="w-36 h-24 relative z-10 overflow-visible">
          <path
            d="M 12 60 Q 90 4 168 60 Q 90 116 12 60 Z"
            fill="#111017"
            stroke="#F32E35"
            strokeOpacity="0.85"
            strokeWidth="2"
          />
          <circle
            cx="90"
            cy="60"
            r="26"
            fill="none"
            stroke="#4E50DE"
            strokeWidth="2.5"
          />
          <circle cx="90" cy="60" r="11" fill="#08070B" stroke="#FEFEFE" strokeOpacity="0.55" />
          <circle cx="95" cy="55" r="3.5" fill="#FEFEFE" />
        </svg>
      </div>
    </div>
  );
}
