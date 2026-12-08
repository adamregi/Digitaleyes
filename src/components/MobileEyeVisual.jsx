import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export default function MobileEyeVisual({ className = '' }) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={`relative mx-auto w-full max-w-[230px] sm:max-w-[270px] aspect-square flex items-center justify-center select-none pointer-events-none ${className}`}
    >
      {/* Ambient radial glow */}
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,rgba(61,245,166,0.22)_0%,rgba(238,242,246,0.06)_45%,rgba(11,20,38,0)_72%)]" />

      {/* Outer concentric radar pulse ring 1 */}
      <motion.div
        className="absolute inset-2 rounded-full border border-[#3DF5A6]/35"
        animate={
          reducedMotion
            ? undefined
            : { scale: [0.94, 1.06, 0.94], opacity: [0.25, 0.65, 0.25] }
        }
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Concentric radar pulse ring 2 */}
      <motion.div
        className="absolute inset-7 rounded-full border border-[#EEF2F6]/25 border-dashed"
        animate={reducedMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
      />

      {/* Inner #3DF5A6 orbital ring */}
      <motion.div
        className="absolute inset-12 rounded-full border border-[#3DF5A6]/50"
        animate={
          reducedMotion
            ? undefined
            : { scale: [1, 1.05, 1], opacity: [0.5, 0.9, 0.5] }
        }
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
      />

      {/* Digital Eye SVG with blinking lid */}
      <svg
        viewBox="0 0 220 220"
        className="relative z-10 w-[78%] h-[78%] drop-shadow-[0_0_24px_rgba(61,245,166,0.32)]"
        fill="none"
      >
        <defs>
          <radialGradient id="mobileEyeIrisGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#9AFBD0" />
            <stop offset="55%" stopColor="#3DF5A6" />
            <stop offset="100%" stopColor="#149A68" />
          </radialGradient>
          <clipPath id="mobileEyeApertureClip">
            <path d="M 24 110 Q 110 42 196 110 Q 110 178 24 110 Z" />
          </clipPath>
        </defs>

        {/* Outer technical reticle ticks */}
        <g stroke="#EEF2F6" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round">
          <line x1="110" y1="8" x2="110" y2="20" />
          <line x1="110" y1="200" x2="110" y2="212" />
          <line x1="8" y1="110" x2="20" y2="110" />
          <line x1="200" y1="110" x2="212" y2="110" />
        </g>

        {/* Eye socket outline */}
        <path
          d="M 24 110 Q 110 42 196 110 Q 110 178 24 110 Z"
          fill="#050B16"
          stroke="#EEF2F6"
          strokeOpacity="0.4"
          strokeWidth="2"
        />

        {/* Animated blinking eye contents */}
        <g clipPath="url(#mobileEyeApertureClip)">
          <motion.g
            style={{ originX: '110px', originY: '110px' }}
            animate={
              reducedMotion
                ? undefined
                : { scaleY: [1, 1, 0.06, 1, 1] }
            }
            transition={{
              duration: 4.2,
              times: [0, 0.88, 0.92, 0.96, 1],
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            {/* Glowing iris */}
            <circle cx="110" cy="110" r="36" fill="url(#mobileEyeIrisGrad)" />
            {/* Luminous iris inner ring */}
            <circle
              cx="110"
              cy="110"
              r="25"
              stroke="#9AFBD0"
              strokeWidth="2"
              strokeOpacity="0.85"
            />
            {/* Crisp pupil */}
            <circle cx="110" cy="110" r="15" fill="#0B1426" />
            {/* Primary and secondary corneal catchlights */}
            <circle cx="120" cy="100" r="4.5" fill="#EEF2F6" />
            <circle cx="101" cy="118" r="2.2" fill="#EEF2F6" fillOpacity="0.85" />
          </motion.g>

          {/* Upper and lower smooth eyelids */}
          <motion.rect
            x="20"
            y="38"
            width="180"
            height="72"
            fill="#0B1426"
            initial={{ y: -72 }}
            animate={
              reducedMotion
                ? { y: -72 }
                : { y: [-72, -72, 0, -72, -72] }
            }
            transition={{
              duration: 4.2,
              times: [0, 0.88, 0.92, 0.96, 1],
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          <motion.rect
            x="20"
            y="110"
            width="180"
            height="72"
            fill="#0B1426"
            initial={{ y: 72 }}
            animate={
              reducedMotion
                ? { y: 72 }
                : { y: [72, 72, 0, 72, 72] }
            }
            transition={{
              duration: 4.2,
              times: [0, 0.88, 0.92, 0.96, 1],
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </g>

        {/* Crisp #3DF5A6 corner accents */}
        <path
          d="M 24 110 Q 110 42 196 110"
          stroke="#3DF5A6"
          strokeOpacity="0.7"
          strokeWidth="1.5"
        />
        <path
          d="M 24 110 Q 110 178 196 110"
          stroke="#3DF5A6"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
      </svg>

      {/* Subtle status badge */}
      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#0B1426]/90 border border-[#3DF5A6]/40 text-[11px] font-medium text-[#EEF2F6] whitespace-nowrap flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-[#3DF5A6]" />
        <span>AI Growth Vision</span>
      </div>
    </div>
  );
}

