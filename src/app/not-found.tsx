"use client";

import Link from "next/link";
import { FuzzyText } from "@/components/reactbits/FuzzyText";
export default function NotFound() {
  return <main className="error-page"><FuzzyText className="error-code">404</FuzzyText><h1>This page isn’t in the system.</h1><p>Check the address or head back to your workspace.</p><Link className="btn btn-primary" href="/">Back to Home</Link></main>;
}
