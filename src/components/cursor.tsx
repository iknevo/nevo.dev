"use client";

import { useEffect, useState } from "react";
import AnimatedCursor from "react-animated-cursor";

export default function Cursor() {
  // null until we know the pointer type, so the cursor never mounts (and flashes) on touch devices.
  const [isTouchDevice, setIsTouchDevice] = useState<boolean | null>(null);

  useEffect(() => {
    const pointer = window.matchMedia("(pointer: coarse)");

    const update = () => setIsTouchDevice(pointer.matches);

    update();
    pointer.addEventListener("change", update);

    return () => pointer.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (isTouchDevice !== false) return;
    document.documentElement.classList.add("custom-cursor");
    return () => document.documentElement.classList.remove("custom-cursor");
  }, [isTouchDevice]);

  if (isTouchDevice !== false) {
    return null;
  }

  return (
    <div className="transition-opacity duration-200 [.cursor-hidden_&]:opacity-0">
      <AnimatedCursor
        innerSize={10}
        outerSize={50}
        showSystemCursor
        color="255,255,255"
        outerAlpha={1}
        innerScale={1}
        outerScale={3.5}
        trailingSpeed={5}
        clickables={["a:not(.no-cursor)", "button:not(.no-cursor)", ".cursor"]}
        outerStyle={{ mixBlendMode: "exclusion" }}
        innerStyle={{ mixBlendMode: "exclusion" }}
      />
    </div>
  );
}
