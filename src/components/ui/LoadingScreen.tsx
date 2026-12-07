// src/components/LoadingScreen.tsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import './LoadingScreen.css';

interface LoadingScreenProps {
  onComplete: () => void;
}

const bootSequences = [
  "INITIALIZING HANIF NUGRAHA...",
  "GADJAH MADA UNIVERSITY..",
  "IOT ENGINEER..",
  "IT CODING TEACHER..",
  "SOFTWARE ENGINEER..",
  "READY...?!",
];

const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const reduceMotion = useReducedMotion();
  const duration = reduceMotion ? 300 : 1500;
  const holdDuration = reduceMotion ? 120 : 320;
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const bootText = bootSequences[Math.min(bootSequences.length - 1, Math.floor(progress * bootSequences.length / 100))];

  useEffect(() => {
    const scrollRoot = document.documentElement;
    const previousOverflow = scrollRoot.style.overflow;
    scrollRoot.style.overflow = 'hidden';
    const start = performance.now();
    const interval = window.setInterval(() => {
      setProgress(Math.min(100, Math.round((performance.now() - start) / duration * 100)));
    }, 48);
    let exitTimer = 0;
    const completeTimer = window.setTimeout(() => {
      window.clearInterval(interval);
      setProgress(100);
      exitTimer = window.setTimeout(() => setIsExiting(true), holdDuration);
    }, duration);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(completeTimer);
      window.clearTimeout(exitTimer);
      scrollRoot.style.overflow = previousOverflow;
    };
  }, [duration, holdDuration]);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {!isExiting && (
        <motion.div key="loading-screen" exit="exit">
          {/* Diagonal Background Top-Left */}
          <motion.div
            className="val-loading-bg val-loading-bg-top-left"
            variants={{ exit: reduceMotion ? { opacity: 0 } : { x: '-100vw', y: '-100vh' } }}
            transition={{ delay: reduceMotion ? 0 : 0.16, duration: reduceMotion ? 0.2 : 0.8, ease: [0.65, 0, 0.24, 1] }}
          />

          {/* Diagonal Background Bottom-Right */}
          <motion.div
            className="val-loading-bg val-loading-bg-bottom-right"
            variants={{ exit: reduceMotion ? { opacity: 0 } : { x: '100vw', y: '100vh' } }}
            transition={{ delay: reduceMotion ? 0 : 0.16, duration: reduceMotion ? 0.2 : 0.8, ease: [0.65, 0, 0.24, 1] }}
          />

          {/* Inner Content (Fades out first before split fully reveals) */}
          <motion.div
            className="val-inner-content"
            variants={{ exit: { opacity: 0 } }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {/* Decorative Background Elements */}
            <div className="val-bg-logo">HN</div>
            <div className="val-texture-overlay"></div>
            <div className="val-scanlines"></div>

            <div className="val-content-wrapper">
              <div className="val-tagline">
                <span className="val-red-text">//</span> {bootText}
              </div>

              <div className="val-progress-container">
                <div className="val-progress-number">
                  {progress.toString().padStart(3, '0')}
                </div>
                <div className="val-progress-bar-bg">
                  <motion.div
                    className="val-progress-bar-fill" style={{ originX: 0 }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ ease: "linear", duration: duration / 1000 }}
                  />
                </div>
              </div>
            </div>

            {/* Corner Decals */}
            <div className="val-corner-decals">
              <div className="val-decal top-left"></div>
              <div className="val-decal bottom-right"></div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LoadingScreen;
