import { LogOut, PhoneCall, Wrench } from 'lucide-react';

interface NavbarProps {
    activeTab: 'inventory' | 'estimates' | 'procurement';
    onTabChange: (tab: 'inventory' | 'estimates' | 'procurement') => void;
    userEmail?: string | null;
    onSignOut?: () => void;
}

export const Navbar = ({
                           activeTab,
                           onTabChange,
                           userEmail,
                           onSignOut,
                       }: NavbarProps) => {
    const tabs: Array<{ id: 'inventory' | 'estimates' | 'procurement'; label: string }> = [
        { id: 'inventory', label: 'Inventory' },
        { id: 'estimates', label: 'Company Agent' },
        { id: 'procurement', label: 'Procurement' },
    ];

    return (
        <header className="h-20 w-full bg-stone-950/40 backdrop-blur-xl border-b border-white/10 fixed top-0 left-0 z-50 px-6 lg:px-12 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-400/30 flex items-center justify-center">
                    <Wrench className="w-4 h-4 text-emerald-400" />
                </div>
                <span className="font-bold tracking-tight text-xl text-white font-sans">
                    Prater <span className="text-emerald-400 font-semibold">Plumbing LLC</span>
                </span>
            </div>

            <nav className="hidden md:flex items-center gap-2">
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => onTabChange(tab.id)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                                isActive
                                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                                    : 'text-stone-400 hover:text-white hover:bg-white/5 border border-transparent'
                            }`}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </nav>

            <div className="flex items-center gap-4">
                <a
                    href="tel:+1555555555"
                    className="hidden sm:flex items-center gap-2 text-xs font-semibold text-stone-400 hover:text-white transition-colors uppercase tracking-wider"
                >
                    <PhoneCall className="w-3.5 h-3.5 text-emerald-400" /> Dispatch Line
                </a>

                {userEmail && (
                    <span className="hidden xl:inline text-xs font-mono text-stone-400">
                        {userEmail}
                    </span>
                )}

                {onSignOut && (
                    <button
                        type="button"
                        onClick={onSignOut}
                        className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-2"
                    >
                        <LogOut className="w-3.5 h-3.5 text-emerald-400" /> Sign Out
                    </button>
                )}
            </div>
        </header>
    );
};