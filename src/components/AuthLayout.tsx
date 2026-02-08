export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F7]">
      <header className="h-14 flex items-center px-6 border-b bg-white">
        <span className="text-lg font-semibold text-[#1A1A1A]">
          Bark-A-luru
        </span>
      </header>

      <main className="flex flex-1 justify-center items-start pt-20 px-6">
        <div className="w-full max-w-md bg-white rounded-xl shadow-sm p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
