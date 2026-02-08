type Props = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  error?: string;
};

export function TextInput({ label, value, onChange, placeholder, error }: Props) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium text-gray-700">
        {label}
      </label>

      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 
          ${error ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-[#2B6DF6]/30'}`}
      />

      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
