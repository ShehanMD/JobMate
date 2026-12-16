import React, { useMemo } from 'react';

const SeasonThemes = ({ theme = 'snow', count = 45 }) => {
  const snowflakes = useMemo(() => {
    return Array.from({ length: count }).map((_, index) => ({
      id: index,
      left: `${Math.random() * 100}%`,
      animationDuration: `${Math.random() * 6 + 6}s`,
      animationDelay: `${Math.random() * 5}s`,
      opacity: Math.random() * 0.45 + 0.35,
      size: `${Math.random() * 12 + 10}px`,
    }));
  }, [count]);

  if (theme !== 'snow') return null;

  return (
    <>
      <style>
        {`
          .season-theme-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            pointer-events: none;
            z-index: 9999;
            overflow: hidden;
          }

          .snowflake {
            position: absolute;
            top: -30px;
            color: #e6f4f1;
            user-select: none;
            text-shadow: 0 0 4px rgba(15, 118, 110, 0.25);
            animation-name: fallAndSway;
            animation-timing-function: linear;
            animation-iteration-count: infinite;
          }

          @keyframes fallAndSway {
            0% {
              transform: translateY(-30px) translateX(0px) rotate(0deg);
            }
            50% {
              transform: translateY(50vh) translateX(18px) rotate(180deg);
            }
            100% {
              transform: translateY(105vh) translateX(-12px) rotate(360deg);
            }
          }
        `}
      </style>

      <div className="season-theme-overlay" aria-hidden="true">
        {snowflakes.map((flake) => (
          <div
            key={flake.id}
            className="snowflake"
            style={{
              left: flake.left,
              fontSize: flake.size,
              opacity: flake.opacity,
              animationDuration: flake.animationDuration,
              animationDelay: flake.animationDelay,
            }}
          >
            ❄
          </div>
        ))}
      </div>
    </>
  );
};

export default SeasonThemes;