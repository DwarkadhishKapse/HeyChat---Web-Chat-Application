import chatBg from "../../assets/chatBackground.png";

export default function ChatLayout({ sidebar, chat, hasSelection }) {
  return (
    <main className="flex h-dvh w-full overflow-hidden bg-[#101316]">
      <aside className={(hasSelection ? "hidden md:flex" : "flex") + " w-full flex-col border-r border-white/10 bg-[#15191d] md:w-[21rem] md:shrink-0"} aria-label="Conversations">
        {sidebar}
      </aside>
      <section className={(hasSelection ? "flex" : "hidden md:flex") + " relative min-w-0 flex-1 flex-col"} aria-label="Conversation">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.06]" style={{ backgroundImage: "url(" + chatBg + ")" }} />
        <div className="relative flex min-h-0 flex-1 flex-col">{chat}</div>
      </section>
    </main>
  );
}
