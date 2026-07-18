"use client";

import Image from "next/image";
import keyboardSrc from "@/public/magic-keyboard@2x.png";
import { useReducedMotion } from "@/components/speed/useSpeedProof";
import styles from "./keyboard.module.css";
import { StatusBubble } from "./StatusBubble";
import { useKeyboardCycle } from "./useKeyboardCycle";

export function KeyboardStage() {
  const reduced = useReducedMotion();
  const { stageRef, phase, running } = useKeyboardCycle(reduced);

  return (
    <div ref={stageRef} className={styles.stage}>
      <Image
        src={keyboardSrc}
        alt="Apple Magic Keyboard"
        placeholder="blur"
        sizes="(max-width: 640px) 90vw, 640px"
        className="block h-auto w-full select-none"
        draggable={false}
      />

      <StatusBubble phase={phase} running={running} reduced={reduced} />
    </div>
  );
}
