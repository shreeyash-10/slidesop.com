/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import styles from "./upload.module.css";

type UploadResponse = {
  deckId: string;
  slideCount: number;
  name?: string;
};

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [slideCount, setSlideCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState<UploadResponse | null>(null);

  const previewName = useMemo(
    () => file?.name ?? uploaded?.name ?? "deck.pdf",
    [file, uploaded]
  );

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) {
      setError("Select a PDF to upload");
      return;
    }

    setLoading(true);
    setError(null);

    const body = new FormData();
    body.append("file", file);
    body.append("slideCount", String(slideCount));

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body,
      });

      if (!res.ok) {
        throw new Error("Upload failed");
      }

      const json = (await res.json()) as UploadResponse;
      setUploaded(json);
      router.push(`/present/${json.deckId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.shell}>
      <div className={styles.left}>
        <div className={styles.crumbs}>
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span>Upload</span>
        </div>
        <h1>Upload a deck</h1>
        <p className={styles.lede}>
          Drag in a PDF and we&apos;ll create a LiveKit-ready session. The API
          currently seeds placeholder slides; swap in Textract/Deepgram once the
          backend agent is live.
        </p>

        <form className={styles.form} onSubmit={onSubmit}>
          <label className={styles.field}>
            <span>Deck file (PDF for now)</span>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>

          <label className={styles.field}>
            <span>Slide count (placeholder)</span>
            <input
              type="number"
              min={1}
              value={slideCount}
              onChange={(e) => setSlideCount(Number(e.target.value))}
            />
          </label>

          <button className={styles.submit} type="submit" disabled={loading}>
            {loading ? "Uploading..." : "Upload & start presenting"}
          </button>
          {error && <p className={styles.error}>{error}</p>}
          {uploaded && (
            <p className={styles.success}>
              Deck ready. Redirecting to presenter for <strong>{previewName}</strong>{" "}
              (slides: {uploaded.slideCount})
            </p>
          )}
        </form>

        <div className={styles.callout}>
          <h3>Pipeline phases</h3>
          <ul>
            <li>Phase 1: upload, placeholder slide images, Groq slide explain</li>
            <li>Phase 2: LiveKit room + token mint, mic publish</li>
            <li>Phase 3: Agent joins, turn detection + Deepgram → Groq → Murf</li>
            <li>Phase 4: Listening window + auto-advance/interrupt logic</li>
          </ul>
        </div>
      </div>

      <div className={styles.right}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.badge}>Preview</span>
            <span className={styles.filename}>{previewName}</span>
          </div>
          <div className={styles.previewBox}>
            <img
              alt="Slide preview placeholder"
              src="https://placehold.co/640x360/0f1728/eff2ff?text=Slide+preview"
            />
          </div>
          <div className={styles.hint}>
            You will land on <code>/present/&lt;deckId&gt;</code> immediately after
            upload. LiveKit tokens are minted per room in the presenter screen.
          </div>
        </div>

        <div className={styles.helper}>
          No PDF?{" "}
          <Link href="/present/demo-deck">
            Use the seeded demo deck (3 slides)
          </Link>
        </div>
      </div>
    </main>
  );
}
