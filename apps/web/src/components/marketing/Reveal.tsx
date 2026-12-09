"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { LazyMotion, domAnimation, m, useInView, useReducedMotion } from "framer-motion";

type RevealDirection = "up" | "right";
type RevealTrigger = "view" | "load";

export function RevealMotion({ children }: { children: ReactNode }) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>;
}

export function Reveal({
  children,
  className,
  delay = 0,
  direction = "up",
  trigger = "view",
  role,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: RevealDirection;
  trigger?: RevealTrigger;
  role?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const prefersReducedMotion = useReducedMotion();
  const [hydrated, setHydrated] = useState(false);

  // Keep server-rendered content visible until hydration, then allow the viewport
  // observer to control its entrance. This progressive enhancement is intentional.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setHydrated(true), []);

  const reduceMotion = prefersReducedMotion === true;
  const visible = reduceMotion || !hydrated || inView || trigger === "load";
  const offset = direction === "right" ? { x: 16, y: 0 } : { x: 0, y: 16 };
  const variants = {
    hidden: reduceMotion ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, ...offset },
    visible: { opacity: 1, x: 0, y: 0 },
  };
  const itemClassName = className ? `reveal-item ${className}` : "reveal-item";

  if (trigger === "load" && !hydrated) {
    return <div className={itemClassName} role={role}>{children}</div>;
  }

  return (
    <m.div
      ref={ref}
      className={itemClassName}
      role={role}
      initial={trigger === "load" && !reduceMotion ? "hidden" : false}
      animate={visible ? "visible" : "hidden"}
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      variants={variants}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: delay / 1000 }}
      data-reveal-trigger={trigger}
    >
      {children}
    </m.div>
  );
}

export function RevealGroup({
  children,
  className,
  itemClassName,
  direction = "up",
  trigger = "view",
  stagger = 70,
  role,
  ariaLabel,
  itemRole,
}: {
  children: ReactNode;
  className: string;
  itemClassName?: string;
  direction?: RevealDirection;
  trigger?: RevealTrigger;
  stagger?: number;
  role?: string;
  ariaLabel?: string;
  itemRole?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const revealed = trigger === "load" || inView;
  return (
    <div ref={ref} className={className} role={role} aria-label={ariaLabel} data-revealed={revealed ? "true" : "false"}>
      {Children.map(children, (child, index) => (
        <Reveal
          key={index}
          className={itemClassName}
          delay={index * stagger}
          direction={direction}
          trigger={trigger}
          role={itemRole}
        >
          {child}
        </Reveal>
      ))}
    </div>
  );
}
