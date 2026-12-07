import type { Metadata } from "next";
import { BridgeLibrary } from "@/components/bridge/BridgeLibrary";

export const metadata: Metadata = {
  title: "NIOS Contact क्लास नोट्स | TETTESTHUB",
  robots: { index: false, follow: false },
};

export default function BridgeCoursePage() {
  return <main className="container-page space-y-6 py-8">
    <header className="rounded-3xl bg-slate-900 p-6 text-white sm:p-10">
      <p className="text-xs font-bold uppercase tracking-widest text-lime-300">TETTESTHUB • NIOS B.Ed. Bridge Course</p>
      <h1 className="my-3 text-3xl font-bold sm:text-4xl">Contact क्लास नोट्स</h1>
      <p className="text-base text-slate-200">40 सत्र · 400 पेज · दिनांक और सत्र के क्रम में</p>
    </header>
    <BridgeLibrary />
    <p className="text-sm text-slate-600">स्वतंत्र अध्ययन सहायता। यह आधिकारिक NIOS सामग्री नहीं है।</p>
  </main>;
}
