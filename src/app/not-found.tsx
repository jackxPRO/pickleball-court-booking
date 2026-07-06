import Link from "next/link";
import { Logo } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <Logo showText={false} size={72} />
      <h1 className="mt-6 font-display text-6xl font-black gold-text">404</h1>
      <p className="mt-2 text-lg text-white">Page not found</p>
      <p className="mt-1 max-w-md text-sm text-stone-400">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn-primary">
          Back to Home
        </Link>
        <Link href="/booking" className="btn-secondary">
          Book a Court
        </Link>
      </div>
    </div>
  );
}
