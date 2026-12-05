import { useState } from "react";

export default function PasswordField({
  id,
  name = "password",
  label = "Password",
  autoComplete,
  placeholder,
  value,
  onChange,
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="mt-5">
      <label htmlFor={id} className="block text-sm font-bold">{label}</label>
      <div className="relative">
        <input
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          type={showPassword ? "text" : "password"}
          autoComplete={autoComplete}
          required
          placeholder={placeholder}
          className="mt-2 h-14 w-full rounded-[2px] border border-[#cbbda9] bg-transparent pl-4 pr-20 text-base placeholder:text-[#75695d]"
        />
        <button
          type="button"
          aria-controls={id}
          onClick={() => setShowPassword((visible) => !visible)}
          className="absolute bottom-0 right-0 h-14 px-4 text-sm font-bold text-[#a63510]"
        >
          {showPassword ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}
