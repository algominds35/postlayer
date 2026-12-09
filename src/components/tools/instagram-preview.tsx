"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { countGraphemes } from "@/lib/tools/character-limits";

const IG_CAPTION_LIMIT = 2200;

export function InstagramPreview() {
  const [username, setUsername] = useState("yourbrand");
  const [imageUrl, setImageUrl] = useState(
    "https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=800&q=80",
  );
  const [caption, setCaption] = useState(
    "New drop. Client-side preview only — PostLayer publishes real Instagram posts via Meta when you use the API.",
  );
  const [broken, setBroken] = useState(false);
  const length = countGraphemes(caption);

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div className="space-y-4">
        <div>
          <label htmlFor="ig-user" className="text-sm font-medium">
            Username
          </label>
          <Input
            id="ig-user"
            className="mt-2"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="ig-image" className="text-sm font-medium">
            Image URL
          </label>
          <Input
            id="ig-image"
            className="mt-2"
            value={imageUrl}
            onChange={(e) => {
              setBroken(false);
              setImageUrl(e.target.value);
            }}
            placeholder="https://"
          />
        </div>
        <div>
          <label htmlFor="ig-caption" className="text-sm font-medium">
            Caption
          </label>
          <textarea
            id="ig-caption"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows={8}
            className="mt-2 w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          />
          <p
            className={`mt-2 text-sm ${
              length > IG_CAPTION_LIMIT
                ? "text-[var(--danger)]"
                : "text-[var(--muted-foreground)]"
            }`}
          >
            {length}/{IG_CAPTION_LIMIT}
          </p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-sm">
        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_0_0_1px_var(--border)]">
          <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--muted)] text-xs font-medium">
              {(username.trim()[0] || "P").toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium leading-none">
                {username.trim() || "username"}
              </p>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Preview only
              </p>
            </div>
          </div>
          <div className="relative aspect-square bg-[var(--muted)]">
            {!broken && imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageUrl}
                alt="Instagram post preview"
                className="h-full w-full object-cover"
                onError={() => setBroken(true)}
              />
            ) : (
              <div className="flex h-full items-center justify-center px-6 text-center text-sm text-[var(--muted-foreground)]">
                {imageUrl
                  ? "Could not load image URL"
                  : "Paste an image URL to preview"}
              </div>
            )}
          </div>
          <div className="space-y-3 px-4 py-4">
            <div className="flex gap-4 text-xs uppercase tracking-wide text-[var(--muted-foreground)]">
              <span>Like</span>
              <span>Comment</span>
              <span>Share</span>
            </div>
            <p className="text-sm leading-relaxed">
              <span className="font-medium">
                {username.trim() || "username"}{" "}
              </span>
              {caption}
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-[var(--muted-foreground)]">
          Approximate layout for planning — not an official Instagram UI and not
          a live publish action.
        </p>
      </div>
    </div>
  );
}
