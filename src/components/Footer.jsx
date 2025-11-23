import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-white">
      <div className="max-w-5xl mx-auto px-4 py-6 text-sm text-slate-500 flex flex-col md:flex-row justify-between gap-4">
        <div>© {new Date().getFullYear()} TinyLink</div>
        <div className="flex items-center gap-16">
          <Link
            href="https://github.com/niki-commit/tiny-link"
            className="hover:underline"
            target="_blank"
          >
            Source Code
          </Link>
          <Link
            href="https://www.linkedin.com/in/ravuri-nikhil"
            className="hover:underline"
            target="_blank"
          >
            Developer LinkedIn
          </Link>
        </div>
      </div>
    </footer>
  );
}
