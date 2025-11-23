import Link from "next/link";
import React from "react";
import CreateModalTrigger from "./CreateModalTrigger";

export default function Navbar() {
  return (
    <header className="bg-white border-b sticky top-0">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link href="/" className="flex flex-col items-center">
          <span className="text-2xl font-bold text-slate-800">TinyLink</span>

          <span className="text-xs text-slate-500 hidden md:inline">
            Short links, Simple stats
          </span>
        </Link>

        <nav className="flex items-center gap-4 text-sm md:gap-10 md:text-xl">
          <Link href="/" className="text-slate-600">
            Dashboard
          </Link>
          <CreateModalTrigger />
        </nav>
      </div>
    </header>
  );
}
