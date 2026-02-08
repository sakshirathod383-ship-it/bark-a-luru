export function PrimaryButton({
  children,
  loading,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      {...props}
      disabled={loading}
      className="w-full mt-4 bg-[#2B6DF6] hover:bg-[#1f56cc] text-white py-2.5 rounded-md text-sm font-medium transition disabled:opacity-60"
    >
      {loading ? 'Please wait…' : children}
    </button>
  );
}