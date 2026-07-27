"use client";
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import LandingNew from "./landing-new";

export default function LandingOverlay() {
  const [showLanding, setShowLanding] = useState(true);

  const handleEnterSite = () => {
    setShowLanding(false);
    sessionStorage.setItem("hasVisited", "true");
  };

  useEffect(() => {
    const hasVisited = sessionStorage.getItem("hasVisited");
    const hasHash = window.location.hash;

    if (hasVisited || hasHash) {
      setShowLanding(false);

      if (hasHash) {
        setTimeout(() => {
          const element = document.getElementById(hasHash.substring(1));
          if (element) element.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }
    }
  }, []);

  return (
    <AnimatePresence mode="wait">
      {showLanding && (
        <motion.div
          key="landing-overlay"
          className="fixed inset-0 z-[9999]"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          <LandingNew onEnter={handleEnterSite} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
