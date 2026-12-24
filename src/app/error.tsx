"use client";

import { useEffect } from "react";
import Link from "next/link";
import { FuzzyText } from "@/components/reactbits/FuzzyText";
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <main className="error-page"><FuzzyText className="error-code">Error</FuzzyText><h1>Something went wrong.</h1><p>Your workspace data is safe. You can try again or return home.</p><div className="error-actions"><button className="btn btn-secondary" onClick={reset}>Try again</button><Link className="btn btn-primary" href="/">Back to Home</Link></div></main>;
}
