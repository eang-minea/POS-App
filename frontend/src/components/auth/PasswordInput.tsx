"use client";

import { useState, type InputHTMLAttributes } from "react";

interface PasswordInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
}

export function PasswordInput({
  label,
  id,
  className = "",
  ...props
}: PasswordInputProps) {
  const [show, setShow] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-medium text-[#4B362C] mb-1.5"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          className={`w-full rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] px-3.5 py-2.5 pr-14 text-sm text-[#2B1D16] placeholder:text-[#9A8577] focus:border-[#4A3022] focus:outline-none ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShow((prev) => !prev)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#4A3022] hover:underline"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}