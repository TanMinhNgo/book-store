export function PlaceholderPage({ title }: { title: string }) {
  return (
    <section>
      <h1 className="mb-2 text-2xl font-semibold">{title}</h1>
      <p className="text-slate-600">Chức năng đang được phát triển.</p>
    </section>
  );
}
