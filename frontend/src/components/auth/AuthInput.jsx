export default function AuthInput({ label, ...props }) {
  return (
    <label className="block text-sm font-medium text-zinc-300">
      {label}
      <input {...props} required className="mt-1.5 block w-full rounded-xl border border-white/10 bg-[#101316] px-3 py-2.5 text-base text-white sm:text-sm" />
    </label>
  );
}
