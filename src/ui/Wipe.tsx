import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";
import { useMenu } from "../state/menuState.ts";

/**
 * The signature transition, about 0.7 s:
 *   black strip cuts in -> three chevrons sweep left -> swap screens while
 *   everything is covered -> the last chevron leaves and reveals the new screen.
 */
export function Wipe() {
  const wipeTo = useMenu((s) => s.wipeTo);
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!wipeTo) return;
    const { swapUnderWipe, endWipe } = useMenu.getState();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      swapUnderWipe();
      endWipe();
      return;
    }

    const ctx = gsap.context(() => {
      gsap.timeline({ onComplete: endWipe })
        .fromTo(".wipe-strip", { xPercent: 100 }, { xPercent: 0, duration: 0.12, ease: "power3.out" }, 0)
        .fromTo(".wipe-text", { x: 60 }, { x: -60, duration: 0.62, ease: "none" }, 0)
        .fromTo(".chev", { xPercent: 100 },
          { xPercent: 0, duration: 0.2, ease: "power1.in", stagger: 0.09 }, 0.06)
        .call(swapUnderWipe, undefined, 0.45)
        .set(".chev:not(.c3)", { autoAlpha: 0 }, 0.45)
        .to(".c3", { xPercent: -100, duration: 0.18, ease: "power1.out" }, 0.47)
        .to(".wipe-strip", { scaleY: 0, duration: 0.1 }, 0.58);
    }, root);
    return () => ctx.revert();
  }, [wipeTo]);

  if (!wipeTo) return null;
  return (
    <div className="wipe" ref={root} aria-hidden="true">
      <div className="chev c1" /><div className="chev c2" /><div className="chev c3" />
      <div className="wipe-strip"><span className="wipe-text">A G E N T &nbsp; S E L E C T</span></div>
    </div>
  );
}
