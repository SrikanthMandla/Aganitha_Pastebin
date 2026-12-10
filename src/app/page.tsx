
"use client";

import { useState } from "react";

type CreatePasteResponse = {
  id?: string;
  url?: string;
  error?: string;
};

export default function Home() {
  const [content, setContent] = useState("");
  const [ttlSeconds, setTtlSeconds] = useState("");
  const [maxViews, setMaxViews] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleCreatePaste(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setShareUrl("");
    setCopied(false);

    if (!content.trim()) {
      setError("Please enter some content before creating a paste.");
      return;
    }

    if (
      ttlSeconds &&
      (!Number.isInteger(Number(ttlSeconds)) || Number(ttlSeconds) < 1)
    ) {
      setError("TTL must be a positive integer.");
      return;
    }

    if (
      maxViews &&
      (!Number.isInteger(Number(maxViews)) || Number(maxViews) < 1)
    ) {
      setError("Maximum views must be a positive integer.");
      return;
    }

    const body: {
      content: string;
      ttl_seconds?: number;
      max_views?: number;
    } = { content };

    if (ttlSeconds) {
      body.ttl_seconds = Number(ttlSeconds);
    }

    if (maxViews) {
      body.max_views = Number(maxViews);
    }

    try {
      setLoading(true);

      const response = await fetch("/api/pastes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data: CreatePasteResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to create paste.");
      }

      if (!data.url) {
        throw new Error("The server did not return a paste URL.");
      }

      setShareUrl(data.url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
    } catch {
      setError("Unable to copy the link. Please copy it manually.");
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-100">
      <div className="mx-auto max-w-3xl">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-bold tracking-tight">
            Pastebin Lite
          </h1>
          <p className="mt-3 text-slate-400">
            Create a paste and share your text with a simple link.
          </p>
        </header>

        <form
          onSubmit={handleCreatePaste}
          className="rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-xl"
        >
          <label
            htmlFor="content"
            className="mb-2 block text-sm font-medium"
          >
            Paste content
          </label>

          <textarea
            id="content"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Enter or paste your text here..."
            rows={12}
            className="w-full resize-y rounded-lg border border-slate-700 bg-slate-950 p-4 font-mono text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ttl"
                className="mb-2 block text-sm font-medium"
              >
                Expiration time (seconds)
                <span className="ml-2 text-slate-500">Optional</span>
              </label>

              <input
                id="ttl"
                type="number"
                min="1"
                step="1"
                value={ttlSeconds}
                onChange={(event) => setTtlSeconds(event.target.value)}
                placeholder="e.g. 3600"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="maxViews"
                className="mb-2 block text-sm font-medium"
              >
                Maximum views
                <span className="ml-2 text-slate-500">Optional</span>
              </label>

              <input
                id="maxViews"
                type="number"
                min="1"
                step="1"
                value={maxViews}
                onChange={(event) => setMaxViews(event.target.value)}
                placeholder="e.g. 5"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-500">
            Leave both options empty for a paste with no expiration or view
            limit.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-red-800 bg-red-950/50 p-3 text-sm text-red-300"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Paste"}
          </button>
        </form>

        {shareUrl && (
          <section className="mt-6 rounded-xl border border-green-800 bg-green-950/30 p-6">
            <h2 className="text-lg font-semibold text-green-300">
              Paste created successfully!
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Share this link to let others view your paste:
            </p>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                readOnly
                value={shareUrl}
                aria-label="Shareable paste URL"
                className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-slate-200"
              />

              <button
                type="button"
                onClick={handleCopy}
                className="rounded-lg bg-green-700 px-5 py-3 font-medium hover:bg-green-600"
              >
                {copied ? "Copied!" : "Copy link"}
              </button>
            </div>

            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block text-sm text-blue-400 underline hover:text-blue-300"
            >
              Open paste
            </a>
          </section>
        )}

        <footer className="mt-8 text-center text-xs text-slate-500">
          Pastebin Lite · Simple text sharing
        </footer>
      </div>
    </main>
  );
}
