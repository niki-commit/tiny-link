"use client";
import React, { useEffect, useRef } from "react";
import CreateForm from "./CreateForm";

export default function CreateFormModal({
  onClose = () => {},
  onAfterCreate = () => {},
}) {
  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const firstRef = useRef(null);

  useEffect(() => {
    // --vh trick to handle mobile browser UI (address bar)
    const setVh = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty("--vh", `${vh}px`);
    };
    setVh();
    window.addEventListener("resize", setVh);

    // ESC to close
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);

    // prevent body scroll while modal open
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // focus the first input a moment after mount
    setTimeout(() => {
      try {
        firstRef.current?.focus?.();
      } catch (e) {}
    }, 50);

    // ensure focused input is centered inside panel (helps mobile keyboard)
    function onFocusIn(e) {
      try {
        const target = e.target;
        if (!panelRef.current || !target) return;
        if (!panelRef.current.contains(target)) return;
        setTimeout(() => {
          if (typeof target.scrollIntoView === "function") {
            target.scrollIntoView({
              block: "center",
              inline: "nearest",
              behavior: "smooth",
            });
          }
        }, 140);
      } catch (err) {}
    }
    document.addEventListener("focusin", onFocusIn);

    return () => {
      window.removeEventListener("resize", setVh);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocusIn);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  function onOverlayClick(e) {
    if (e.target === overlayRef.current) onClose();
  }

  return (
    <div
      ref={overlayRef}
      onMouseDown={onOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      style={{
        // ensure overlay fills exactly the viewport height (uses computed --vh)
        minHeight: "calc(var(--vh, 1vh) * 100)",
      }}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" />

      {/* 
        Panel: centered by flex on all screen sizes.
        It uses a strict maxHeight based on --vh so it can be vertically centered
        but also scroll internally if content + keyboard would exceed it.
      */}
      <div
        ref={panelRef}
        className="relative z-10 w-full mx-4"
        style={{
          maxWidth: "720px",
          // keep comfortable vertical margins, but allow internal scroll when needed
          maxHeight: "calc(var(--vh, 1vh) * 100 - 120px)", // 120px total vertical margin
          overflowY: "auto",
          borderRadius: "12px",
          boxShadow: "0 10px 30px rgba(2,6,23,0.15)",
          background: "white",
        }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <h3 className="text-lg font-semibold text-black">
            Create Short Link
          </h3>
          <div>
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="text-slate-600 px-2 py-1 rounded hover:bg-slate-100"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-4">
          <CreateForm
            onSuccess={(created) => {
              try {
                onAfterCreate(created);
              } catch (e) {}
            }}
            firstInputRef={firstRef}
          />
        </div>
      </div>
    </div>
  );
}
