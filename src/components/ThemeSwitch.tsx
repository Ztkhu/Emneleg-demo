interface ThemeSwitchProps {
  isDark: boolean;
  onToggleDark: () => void;
}

export function ThemeSwitch({ isDark, onToggleDark }: ThemeSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      onClick={onToggleDark}
      aria-label={
        isDark ? 'Өдрийн горим руу шилжих' : 'Шөнийн горим руу шилжих'
      }
      title={isDark ? 'Өдрийн горим руу шилжих' : 'Шөнийн горим руу шилжих'}
      className={`relative inline-flex items-center w-[72px] h-10 p-[3px] rounded-full transition-colors duration-300 shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F9D76] ${
        isDark
          ? 'bg-[#12181B]/90 backdrop-blur-md shadow-[0_2px_12px_rgba(0,0,0,0.4)]'
          : 'bg-white/90 backdrop-blur-md shadow-[0_2px_12px_rgba(15,23,42,0.08)]'
      }`}
    >
      {/* Circular Sliding Thumb */}
      <span
        aria-hidden="true"
        className={`absolute top-[3px] left-[3px] w-8 h-8 rounded-full bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] transition-transform duration-300 ease-out shadow-[0_2px_10px_rgba(15,157,118,0.42)] ${
          isDark ? 'translate-x-8' : 'translate-x-0'
        }`}
      />

      {/* Left & Right Icon Slots */}
      <span className="relative z-10 grid grid-cols-2 w-full h-full items-center">
        {/* Day / Compass-Sun Slot */}
        <span
          className={`flex items-center justify-center transition-colors duration-300 ${
            !isDark ? 'text-white' : 'text-[#4E7063]'
          }`}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="3.9" fill="currentColor" />
            <circle
              cx="12"
              cy="12"
              r="5.8"
              stroke="currentColor"
              strokeWidth="1.25"
            />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
              <path
                key={angle}
                d="M12 1.8L13.1 4.5H10.9L12 1.8Z"
                fill="currentColor"
                transform={`rotate(${angle} 12 12)`}
              />
            ))}
          </svg>
        </span>

        {/* Night / Crescent Moon + Sparkle Star + Dot Slot */}
        <span
          className={`flex items-center justify-center transition-colors duration-300 ${
            isDark ? 'text-white' : 'text-[#5A8575]'
          }`}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M10.6 6.2A6.5 6.5 0 1 0 17.6 15.2A5.75 5.75 0 0 1 10.6 6.2Z"
              fill="currentColor"
            />
            <path
              d="M18 5.6L18.8 7.9L21.1 8.7L18.8 9.5L18 11.8L17.2 9.5L14.9 8.7L17.2 7.9L18 5.6Z"
              fill="currentColor"
            />
            <circle
              cx="15.1"
              cy="5.4"
              r="1"
              fill="currentColor"
              opacity="0.72"
            />
          </svg>
        </span>
      </span>
    </button>
  );
}
