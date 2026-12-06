import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Orbit } from "lucide-react";

export default function NotFound() {
  useEffect(() => { document.title = "Page not found | Orbit"; }, []);
  return (
    <div className="bg-dots relative grid min-h-screen place-items-center overflow-hidden px-4">
      <div className="pointer-events-none absolute left-1/2 top-1/3 size-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-[110px]" />
      <div className="relative text-center">
        <div className="flex items-center justify-center gap-2 font-display text-[7rem] font-extrabold leading-none sm:text-[10rem]">
          <span>4</span><Orbit className="size-20 text-accent sm:size-32" strokeWidth={1.6} /><span>4</span>
        </div>
        <h1 className="mt-6 text-3xl font-extrabold">Lost in space</h1>
        <p className="mx-auto mt-3 max-w-sm text-muted">The page you're looking for drifted out of orbit or never existed.</p>
        <Link to="/" className="btn btn-accent mt-8"><ArrowLeft size={16} />Back to home</Link>
      </div>
    </div>
  );
}
