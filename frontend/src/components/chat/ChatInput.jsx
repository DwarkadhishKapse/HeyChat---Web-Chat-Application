import { lazy, Suspense, useEffect, useRef, useState } from "react";

const EmojiPicker = lazy(() => import("emoji-picker-react"));

export default function ChatInput({ onSend, chatId, socket }) {
  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [sending, setSending] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const fileRef = useRef(null);
  const typingTimeout = useRef(null);
  const clientId = useRef(null);
  const uploadPercent = uploadProgress === null ? null : Math.floor(uploadProgress * 100);
  const uploadComplete = uploadProgress >= 1;
  const fileKind = file?.type.startsWith("image/") ? "image"
    : file?.type.startsWith("video/") ? "video" : "attachment";
  const sendStatus = !file ? "Sending message…" : uploadComplete ? "Finishing " + fileKind + "…"
    : "Uploading " + fileKind + "…";

  useEffect(() => () => {
    clearTimeout(typingTimeout.current);
  }, []);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  function changeMessage(value) {
    if (!file) clientId.current = null;
    setMessage(value);
    if (!socket.connected) return;
    if (!typingTimeout.current && value.trim()) socket.emit("typing", { chatId });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      if (socket.connected) socket.emit("stopTyping", { chatId });
      typingTimeout.current = null;
    }, 2000);
  }

  function addEmoji({ emoji }) {
    const input = inputRef.current;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    changeMessage((message.slice(0, start) + emoji + message.slice(end)).slice(0, 4000));
    setShowEmojiPicker(false);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(start + emoji.length, start + emoji.length);
    });
  }

  function selectFile(event) {
    const selected = event.target.files[0];
    event.target.value = "";
    if (!selected) return;
    if (selected.size > 10 * 1024 * 1024) {
      setError("Files must be 10 MB or smaller.");
      return;
    }
    setError("");
    clientId.current = null;
    setFile(selected);
    setPreview(/^(image|video)\//.test(selected.type) ? URL.createObjectURL(selected) : "");
  }

  function clearFile() {
    clientId.current = null;
    setFile(null);
    setPreview("");
  }

  async function submit(event) {
    event.preventDefault();
    if (sending || (!file && !message.trim())) return;
    setSending(true);
    setUploadProgress(null);
    setError("");
    clearTimeout(typingTimeout.current);
    typingTimeout.current = null;
    if (socket.connected) socket.emit("stopTyping", { chatId });
    try {
      clientId.current ??= crypto.randomUUID();
      await onSend(message.trim(), file, clientId.current, setUploadProgress);
      clientId.current = null;
      if (file) clearFile();
      else setMessage("");
    } catch (failure) {
      setError(failure.response?.data?.message || "Couldn’t send. Your draft is still here.");
    } finally {
      setSending(false);
      setUploadProgress(null);
    }
  }

  return (
    <form onSubmit={submit} className="relative shrink-0 border-t border-white/10 bg-[#15191d] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3" onKeyDown={(event) => {
      if (event.key === "Escape") setShowEmojiPicker(false);
    }}>
      {showEmojiPicker && (
        <div className="absolute bottom-full left-0 z-20 max-w-full" aria-label="Emoji picker">
          <Suspense fallback={<p role="status" className="bg-[#15191d] p-3 text-sm">Loading emojis…</p>}>
            <EmojiPicker theme="dark" emojiStyle="native" width="min(320px, 100vw)" height={320} onEmojiClick={addEmoji} />
          </Suspense>
        </div>
      )}
      {error && <p role="alert" className="mb-2 text-xs text-rose-300">{error}</p>}
      <span role="status" className="sr-only">{sending ? sendStatus : ""}</span>
      {file && (
        <div className="mb-2 flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-sm">
          {preview && (fileKind === "image"
            ? <img src={preview} alt="" className="size-12 rounded object-cover" />
            : <video src={preview} muted preload="metadata" className="size-12 rounded object-cover" />)}
          <div className="min-w-0 flex-1">
            <p className="truncate">{file.name}</p>
            {sending && (
              <div className="mt-1 text-xs text-zinc-300">
                <p className="flex justify-between gap-2">{sendStatus}
                  {uploadPercent !== null && !uploadComplete && <span aria-hidden="true">{uploadPercent}%</span>}
                </p>
                {uploadPercent !== null && !uploadComplete && (
                  <progress className="mt-1 block h-1 w-full accent-emerald-400" aria-label={"Upload " + fileKind} value={uploadPercent} max={100} />
                )}
              </div>
            )}
          </div>
          <button type="button" disabled={sending} onClick={clearFile} className="shrink-0 text-zinc-300 hover:text-white">Remove</button>
        </div>
      )}
      <div className="flex items-center gap-2">
        <button type="button" disabled={sending} aria-expanded={showEmojiPicker} aria-label="Insert emoji" onClick={() => setShowEmojiPicker((value) => !value)} className="grid size-9 shrink-0 place-items-center rounded-lg text-lg hover:bg-white/10">☺</button>
        <button type="button" disabled={sending} aria-label="Attach file" onClick={() => fileRef.current.click()} className="grid size-9 shrink-0 place-items-center rounded-lg hover:bg-white/10">📎</button>
        <input ref={fileRef} type="file" hidden onChange={selectFile} />
        <input ref={inputRef} value={message} onChange={(event) => changeMessage(event.target.value)} maxLength={4000} readOnly={sending} aria-label="Message" placeholder="Write a message" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#101316] px-3 py-2 text-base sm:text-sm" />
        <button type="submit" disabled={sending || (!file && !message.trim())} className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-400 px-3 py-2 text-sm font-semibold text-emerald-950 hover:bg-emerald-300 disabled:opacity-60">
          {sending && <span aria-hidden="true" className="size-3.5 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" />}
          {sending ? (file ? (uploadComplete ? "Finishing…" : "Uploading…") : "Sending…") : file ? "Upload" : "Send"}
        </button>
      </div>
    </form>
  );
}
