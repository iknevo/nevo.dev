import Button from "@/src/components/button";
import Cursor from "@/src/components/cursor";
import FloatingDigits from "@/src/components/floating-digits";

export default function NotFound() {
  return (
    <main className="relative mx-auto grid h-screen place-items-center overflow-hidden px-8 text-center">
      <Cursor />
      <FloatingDigits digits={["0", "4"]} />

      <div>
        <span className="text-7xl text-white md:text-9xl">404</span>
        <h1 className="text-2xl leading-snug text-white md:text-3xl">
          My site only has four pages.
          <br />
          How the f*ck did you end up here?
        </h1>
        <Button
          as="link"
          href="/"
          variant="primary"
          className="mt-9 rounded-md font-semibold text-white transition-colors duration-500 hover:text-black"
        >
          Back Home
        </Button>
      </div>
    </main>
  );
}
