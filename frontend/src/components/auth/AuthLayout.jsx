export default function AuthLayout({ title, children }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#101316] p-4">
      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-[#15191d] p-6 shadow-2xl sm:p-8">
        <p className="mb-5 text-xl font-bold tracking-tight">HeyChat<span className="text-emerald-400">.</span></p>
        <h1 className="mb-6 text-2xl font-semibold tracking-tight">{title}</h1>
        {children}
      </section>
    </main>
  );
}
