import type { CSSProperties } from "react";

import { seededRandom } from "@/src/lib/utils";

const ANIMATIONS = ["float", "floatReverse", "float2", "floatReverse2"] as const;
const COUNT = 80;

type Props = {
  digits: [string, string];
};

function buildParticles(digits: [string, string]) {
  const random = seededRandom(COUNT * 7919);
  return Array.from({ length: COUNT }, (_, i) => {
    const size = Math.floor(random() * 20) + 10;
    const speed = Math.floor(random() * 20) + 20;
    const delay = Math.floor(random() * 10) * 0.1;
    const animation = ANIMATIONS[Math.floor(random() * ANIMATIONS.length)];
    const style: CSSProperties = {
      top: `${((random() * 100) / (100 + size / 8)) * 100}%`,
      left: `${((random() * 100) / (100 + size / 10)) * 100}%`,
      fontSize: `${size}px`,
      filter: `blur(${i * 0.02}px)`,
      animation: `${speed}s ${animation} infinite`,
      animationDelay: `${delay}s`,
    };
    return { char: i < COUNT / 2 ? digits[0] : digits[1], style };
  });
}

export default function FloatingDigits({ digits }: Props) {
  return buildParticles(digits).map((item, i) => (
    <span
      key={i}
      aria-hidden="true"
      className="pointer-events-none absolute block opacity-15 motion-reduce:animate-none!"
      style={item.style}
    >
      {item.char}
    </span>
  ));
}
