import Reveal from "./Reveal";
export default function PageHeader({ title, text }: { title: string; text: string }) {
  return (
    <header className="relative overflow-hidden pb-14 pt-36">
      <div aria-hidden className="absolute -right-24 top-10 h-72 w-72 rounded-full bg-brand/30 blur-3xl" />
      <div className="container-x relative"><Reveal>
        <h1 className="h-display max-w-3xl text-5xl sm:text-6xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-paper/70">{text}</p>
      </Reveal></div>
    </header>
  );
}
