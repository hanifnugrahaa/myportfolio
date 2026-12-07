"use client";

import { cn } from "../../lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";
import React, { useRef } from "react";

export interface DockProps extends VariantProps<typeof dockVariants> {
  className?: string;
  magnification?: number;
  distance?: number;
  children: React.ReactNode;
}

const DEFAULT_MAGNIFICATION = 60;
const DEFAULT_DISTANCE = 64;

const dockVariants = cva(
  "group/dock relative isolate mx-auto w-max h-full p-2 flex items-end",
);

export const Dock = React.forwardRef<HTMLDivElement, DockProps>(
  (
    {
      className,
      children,
      magnification = DEFAULT_MAGNIFICATION,
      distance = DEFAULT_DISTANCE,
      ...props
    },
    ref,
  ) => {
    const mouseX = useMotionValue(Infinity);

    const renderChildren = () => {
      return React.Children.map(children, (child) => {
        if (React.isValidElement<DockIconProps>(child) && child.type === DockIcon) {
          return React.cloneElement(child, {
            mouseX,
            magnification,
            distance,
          });
        }
        return child;
      });
    };

    return (
      <motion.div
        ref={ref}
        onPointerMove={event => {
          if (event.pointerType === "mouse") mouseX.set(event.clientX);
        }}
        onPointerLeave={() => mouseX.set(Infinity)}
        onPointerCancel={() => mouseX.set(Infinity)}
        {...props}
        className={cn(dockVariants({ className }), className)}
      >
        <span aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 origin-bottom rounded-full border border-neutral-700 bg-neutral-900/80 shadow-xl sm:backdrop-blur-md motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover/dock:scale-[1.12]" />
        {renderChildren()}
      </motion.div>
    );
  },
);

Dock.displayName = "Dock";

export interface DockIconProps {
  size?: number;
  magnification?: number;
  distance?: number;
  mouseX?: MotionValue<number>;
  className?: string;
  children?: React.ReactNode;
  onClick?: () => void;
  title?: string;
}

export const DockIcon = ({
  size = 40,
  magnification = DEFAULT_MAGNIFICATION,
  distance = DEFAULT_DISTANCE,
  mouseX,
  className,
  children,
  onClick,
  title,
}: DockIconProps) => {
  const ref = useRef<HTMLButtonElement>(null);
  const idleX = useMotionValue(Infinity);
  const reduceMotion = useReducedMotion();

  const distanceCalc = useTransform(mouseX ?? idleX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const targetScale = useTransform(
    distanceCalc,
    [-distance, 0, distance],
    [1, magnification / size, 1],
  );

  const scale = useSpring(targetScale, { stiffness: 340, damping: 28, mass: 0.45 });
  const y = useTransform(scale, value => (1 - value) * 20);

  return (
    <button
      ref={ref}
      type="button"
      aria-label={title}
      style={{ width: size, height: size }}
      onClick={onClick}
      className={cn(
        "group relative grid shrink-0 cursor-pointer place-items-center rounded-full hover:z-10 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
        className,
      )}
    >
      <motion.span style={reduceMotion ? undefined : { scale, y }} aria-hidden="true"
        className="pointer-events-none grid size-full place-items-center rounded-full group-hover:bg-neutral-800 group-focus-visible:bg-neutral-800">
        <span className="grid place-items-center motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover:scale-110">
          {children}
        </span>
      </motion.span>
      {title && <span aria-hidden="true" className="pointer-events-none absolute bottom-[calc(100%+0.75rem)] z-50 whitespace-nowrap rounded-lg border border-neutral-600 bg-neutral-800 px-3 py-1.5 text-xs font-semibold text-white opacity-0 group-focus-visible:opacity-100 motion-safe:transition-opacity [@media(hover:hover)]:group-hover:opacity-100">
        {title}
      </span>}
    </button>
  );
};
