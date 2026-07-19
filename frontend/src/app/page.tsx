"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CardReveal from "./components/CardReveal";

const REVEAL_DURATION_MS = 3000; // matches your 3s CSS loop

export default function Home() {
  const router = useRouter();
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadingOut(true), REVEAL_DURATION_MS - 600);
    const navTimer = setTimeout(() => router.push("/dashboard"), REVEAL_DURATION_MS);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(navTimer);
    };
  }, [router]);

  return (
    <main
      style={{
        opacity: fadingOut ? 0 : 1,
        transition: "opacity 0.6s ease",
      }}
    >
      <CardReveal />
    </main>
  );
}
