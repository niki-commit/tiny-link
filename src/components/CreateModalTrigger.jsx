"use client";
import React, { useState } from "react";
import CreateFormModal from "./CreateFormModal";

export default function CreateModalTrigger() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 bg-blue-600 text-white px-3 py-1 rounded hover:cursor-pointer hover:bg-blue-500"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        Create
      </button>

      {open && (
        <CreateFormModal
          onClose={() => setOpen(false)}
          onAfterCreate={() => setOpen(false)} // closes on successful create
        />
      )}
    </>
  );
}
