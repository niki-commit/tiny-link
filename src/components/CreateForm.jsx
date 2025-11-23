"use client";
import { LinkSchema } from "@/lib/formValidate";
import Link from "next/link";
import React, { useState } from "react";

export default function CreateForm({
  onSuccess = () => {},
  firstInputRef = null,
}) {
  const [url, setUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState(null);
  const [createdShort, setCreatedShort] = useState(null);

  // parsing errors and storing as our required format
  function setErrorsFromZod(err) {
    const out = {};
    if (err?.issues && Array.isArray(err.issues)) {
      for (const e of err.issues) {
        const key = e.path?.[0] || "_";
        if (!out[key]) {
          out[key] = [e.message];
        } else {
          out[key].push(e.message);
        }
      }
    }
    setFieldErrors(out);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFieldErrors({});
    setGlobalError(null);
    setCreatedShort(null);

    const raw = { url, customCode, title };
    const result = LinkSchema.safeParse(raw);
    if (!result.success) {
      console.log(result.error.issues);
      setErrorsFromZod(result.error);
      return;
    }
    const payload = { url: result.data.url, title: result.data.title };
    if (result.data.customCode) payload.customCode = result.data.customCode;

    setLoading(true);
    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = await res.json();
      if (!res.ok) {
        setGlobalError(body.error || "Failed to create link");
      } else {
        setCreatedShort(body.shortUrl);
        // notify others via a DOM event (LinksTable listens)
        try {
          window.dispatchEvent(
            new CustomEvent("tinylink:created", { detail: body })
          );
        } catch (e) {}
        // call onSuccess so parent (modal) can close
        try {
          onSuccess(body);
        } catch (e) {}
        setUrl("");
        setCustomCode("");
        setTitle("");
      }
    } catch (err) {
      setGlobalError("Network error");
    } finally {
      setLoading(false);
    }
  }

  function copyShort() {
    if (!createdShort) return;
    navigator.clipboard.writeText(createdShort);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-3 items-start"
    >
      <div className="w-full">
        <label className="block text-sm font-medium text-slate-700">
          Target URL
        </label>
        <input
          ref={firstInputRef}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com"
          className="mt-1 block w-full border border-slate-200 rounded px-3 py-2 text-black"
        />
        {fieldErrors?.url?.length && (
          <div>
            {fieldErrors.url.map((err, _) => (
              <p key={err} className="text-sm text-red-600 mt-1">
                {err}
              </p>
            ))}
          </div>
        )}
      </div>

      <div className="w-full">
        <label className="block text-sm font-medium text-slate-700">
          Custom code (optional)
        </label>
        <input
          value={customCode}
          onChange={(e) => setCustomCode(e.target.value)}
          placeholder="ABC1234"
          className="mt-1 block w-full border border-slate-200 rounded px-3 py-2 text-black"
        />
        {fieldErrors?.customCode?.length && (
          <div className="text-sm mt-1">
            <p className="text-black">Custom code must:</p>
            <ul className="list-disc list-inside ml-4">
              {fieldErrors.customCode.map((err, _) => (
                <li key={err} className="text-sm text-red-600 mt-1">
                  {err}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="w-full">
        <label className="block text-sm font-medium text-slate-700">
          Title
        </label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="My homepage"
          maxLength={100}
          className="mt-1 block w-full border border-slate-200 rounded px-3 py-2 text-black"
        />
        {fieldErrors?.title?.length && (
          <div>
            {fieldErrors.title.map((err, _) => (
              <p key={err} className="text-sm text-red-600 mt-1">
                {err}
              </p>
            ))}
          </div>
        )}
      </div>

      <div className="w-full flex items-center gap-3 mt-2">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 bg-blue-600 text-white hover:cursor-pointer px-4 py-2 rounded shadow hover:bg-blue-700 disabled:bg-blue-400"
        >
          {loading ? "Creating..." : "Create Short Link"}
        </button>
        {globalError && (
          <div className="text-sm text-red-600">{globalError}</div>
        )}
        {createdShort && (
          <div className="ml-auto flex items-center gap-3">
            <Link
              href={createdShort}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-blue-600"
            >
              {createdShort}
            </Link>
            <button
              type="button"
              onClick={copyShort}
              className="text-sm px-3 py-1 border rounded bg-amber-200 text-black hover:bg-amber-300 hover:cursor-pointer"
            >
              Copy
            </button>
          </div>
        )}
      </div>
    </form>
  );
}
