"use client";

interface AuthModalProps {
  open: boolean;
  title: string;
  description: string;
  buttonLabel?: string;
  onClose: () => void;
}

export function AuthModal({
  open,
  title,
  description,
  buttonLabel = "Done",
  onClose,
}: AuthModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-xl">
        <h2 className="text-2xl font-bold text-[#2B1D16]">{title}</h2>
        <p className="mt-3 text-sm leading-relaxed text-[#7A6356] whitespace-pre-line">
          {description}
        </p>
        <div className="mt-7 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#4A3022] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#3A2419] transition"
          >
            {buttonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}