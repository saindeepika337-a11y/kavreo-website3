import Button from "@/components/ui/Button";
export default function NotFound() {
  return (
    <section className="relative flex min-h-[70vh] items-center overflow-hidden pt-32"><div aria-hidden className="mesh absolute inset-0" />
      <div className="container-x relative text-center">
        <p className="h-display shimmer-text text-8xl sm:text-9xl">404</p>
        <h1 className="mt-4 font-display text-3xl font-semibold">This page took a wrong turn</h1>
        <p className="mx-auto mt-3 max-w-md text-paper/70">The page you are looking for may have moved or no longer exists.</p>
        <div className="mt-8 flex justify-center gap-4"><Button href="/">Back to home</Button><Button href="/contact" variant="ghost">Contact us</Button></div>
      </div>
    </section>
  );
}
