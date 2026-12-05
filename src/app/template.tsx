"use client";

import { motion, useReducedMotion } from "motion/react";

export default function PageTemplate({ children }: Readonly<{ children: React.ReactNode }>) {
  const reduceMotion = useReducedMotion();
  return <motion.div initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0.15 : 0.3 }}>{children}</motion.div>;
}
