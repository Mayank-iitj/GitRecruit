export default function Header() {
    return (
        <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-black/70 backdrop-blur-2xl">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
                <a href="#top" className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-rose-500 to-red-700 text-sm font-black text-white shadow-lg shadow-red-500/30">
                        G
                    </div>
                    <div>
                        <p className="text-[10px] uppercase tracking-[0.45em] text-red-300/80">GitRecruit AI</p>
                        <p className="text-sm text-slate-300">Recruiter simulation engine</p>
                    </div>
                </a>

                <div className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
                    <a href="#top" className="transition hover:text-white">Home</a>
                    <a href="#analyze" className="transition hover:text-white">Analyze</a>
                    <a href="#results" className="transition hover:text-white">Results</a>
                </div>

                <a
                    href="#analyze"
                    className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-red-600 hover:text-white"
                >
                    Analyze Now
                </a>
            </div>
        </header>
    );
}