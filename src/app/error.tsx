"use client";

import Button from "@/src/components/button";
import Cursor from "@/src/components/cursor";
import FloatingDigits from "@/src/components/floating-digits";

type Props = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ reset }: Props) {
  return (
    <main className="relative mx-auto grid h-screen place-items-center overflow-hidden px-8 text-center">
      <Cursor />
      <FloatingDigits digits={["0", "5"]} />

      <div>
        <span className="text-7xl text-white md:text-9xl">500</span>
        <h1 className="text-2xl leading-snug text-white md:text-3xl">
          Something broke.
          <br />
          Probably my fault.
        </h1>
        <div className="mt-9 flex items-center justify-center gap-4">
          <Button
            as="link"
            href="/"
            variant="primary"
            className="rounded-md font-semibold text-white transition-colors duration-500 hover:text-black max-sm:px-2 max-sm:py-4 max-sm:text-xs"
          >
            Back Home
          </Button>
          <Button
            as="button"
            onClick={reset}
            variant="secondary"
            className="rounded-md font-semibold max-sm:px-2 max-sm:py-4 max-sm:text-xs"
          >
            Try Again
          </Button>
        </div>
      </div>
    </main>
  );
}
