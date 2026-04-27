export default function Header() {
    return (
        <header className="fixed inset-x-0 top-0 z-50 border-b border-violet-300/10 bg-[#060510]/80 backdrop-blur-2xl">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
                <a href="#top" className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-400 to-fuchsia-600 text-sm font-black text-white shadow-lg shadow-fuchsia-500/40">
                        G
                    </div>
                    <div>
                        <p className="text-[10px] uppercase tracking-[0.45em] text-violet-200/90">GitRecruit AI</p>
                        <p className="text-sm text-slate-300">Intelligent recruiter simulation</p>
                    </div>
                </a>

                <div className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
                    <a href="#top" className="transition hover:text-white">Home</a>
                    <a href="#solutions" className="transition hover:text-white">Solutions</a>
                    <a href="#process" className="transition hover:text-white">Process</a>
                    <a href="#pricing" className="transition hover:text-white">Pricing</a>
                    <a href="#faq" className="transition hover:text-white">FAQ</a>
                </div>

                <a
                    href="#analyze"
                    className="rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110"
                >
                    Get Started
                </a>
            </div>
        </header>
    );
}