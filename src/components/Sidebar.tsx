import {
    Boxes,
    Bot,
    ChevronLeft,
    LayoutDashboard,
    Menu,
    Truck,
    type LucideIcon,
} from 'lucide-react';
import { useSidebar } from '@/context/SidebarContext';
import { ScrollArea } from '@/components/ui/scroll-area';

export type OpsTab = 'inventory' | 'estimates' | 'procurement';

interface SidebarProps {
    activeTab: OpsTab;
    onTabChange: (tab: OpsTab) => void;
}

interface NavItem {
    id: OpsTab;
    name: string;
    icon: LucideIcon;
}

const CORE_ITEMS: NavItem[] = [
    { id: 'inventory', name: 'Inventory', icon: Boxes },
];

const AGENT_ITEMS: NavItem[] = [
    { id: 'estimates', name: 'Company Agent', icon: Bot },
    { id: 'procurement', name: 'Supply Orders', icon: Truck },
];

export const Sidebar = ({ activeTab, onTabChange }: SidebarProps) => {
    const { isOpen, toggle } = useSidebar();
    const isCollapsed = !isOpen;

    const renderNavButton = (item: NavItem, scaleIcon = false) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;

        return (
            <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`w-full relative flex items-center h-12 rounded-xl transition-all duration-300 group overflow-hidden text-left ${
                    isActive
                        ? 'bg-emerald-500/10 text-emerald-100 border border-emerald-500/20 shadow-inner'
                        : 'text-stone-400 hover:bg-white/5 hover:text-white border border-transparent'
                }`}
            >
                <div className="flex items-center justify-center min-w-[56px]">
                    <Icon
                        size={20}
                        className={`transition-all duration-300 ${
                            isActive
                                ? `${scaleIcon ? 'scale-110 ' : ''}text-emerald-400`
                                : 'group-hover:text-stone-200'
                        }`}
                    />
                </div>
                <span
                    className={`text-sm font-semibold tracking-wide whitespace-nowrap transition-all duration-500 delay-100 ${
                        isCollapsed ? 'opacity-0 translate-x-4' : 'opacity-100 translate-x-0'
                    }`}
                >
                    {item.name}
                </span>
                {isActive && (
                    <div className="absolute left-0 top-2 bottom-2 w-1 bg-emerald-500 rounded-r-full shadow-[0_0_12px_rgba(16,185,129,0.6)]" />
                )}
            </button>
        );
    };

    return (
        <aside
            className={`sticky top-20 flex flex-col h-[calc(100vh-5rem)] bg-stone-950/40 backdrop-blur-xl border-r border-white/10 z-40
            transition-[width] duration-500 will-change-[width] transform-gpu shrink-0
            ${isCollapsed ? 'w-20' : 'w-64'}`}
            style={{ transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)' }}
        >
            {/* HEADER AREA */}
            <div className="h-16 flex items-center px-4 shrink-0 border-b border-white/5 overflow-hidden gap-3">
                <button
                    type="button"
                    onClick={toggle}
                    aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    className="flex items-center justify-center min-w-[40px] h-10 rounded-xl bg-white/5 border border-white/10 text-emerald-400 hover:text-white hover:bg-emerald-600/20 hover:border-emerald-500/50 transition-all duration-300 group/trigger shrink-0"
                >
                    {isCollapsed ? (
                        <Menu className="w-5 h-5" />
                    ) : (
                        <ChevronLeft className="w-5 h-5 group-hover/trigger:-translate-x-0.5 transition-transform" />
                    )}
                </button>

                <div
                    className={`flex items-center gap-2 transition-all duration-500 ${
                        isCollapsed
                            ? 'opacity-0 -translate-x-4 pointer-events-none'
                            : 'opacity-100 translate-x-0'
                    }`}
                >
                    <div className="h-4 w-[1px] bg-white/20 mx-1" />
                    <LayoutDashboard className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="font-bold text-xs tracking-widest text-white whitespace-nowrap uppercase">
                        Prater <span className="text-emerald-400">Ops</span>
                    </span>
                </div>
            </div>

            {/* NAVIGATION SECTION */}
            <ScrollArea className="flex-1 py-6 px-3">
                <nav className="space-y-8">
                    <div className="space-y-1">
                        {CORE_ITEMS.map((item) => renderNavButton(item, false))}
                    </div>

                    {/* PILL DIVIDER */}
                    <div className="relative flex items-center justify-center py-2 h-8">
                        <div className="absolute inset-0 flex items-center px-4">
                            <div className="w-full border-t border-white/5" />
                        </div>
                        <div
                            className={`relative transition-all duration-700 ease-in-out flex items-center justify-center ${
                                isCollapsed
                                    ? 'w-2 h-2 bg-emerald-500/40 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.3)]'
                                    : 'bg-stone-900 px-4 py-1 rounded-full border border-white/10 shadow-inner w-auto'
                            }`}
                        >
                            <span
                                className={`text-[9px] font-mono font-black text-stone-500 uppercase tracking-[0.3em] whitespace-nowrap transition-opacity duration-300 ${
                                    isCollapsed ? 'opacity-0' : 'opacity-100 delay-200'
                                }`}
                            >
                                AI Engine
                            </span>
                        </div>
                    </div>

                    <div className="space-y-2">
                        {AGENT_ITEMS.map((item) => renderNavButton(item, true))}
                    </div>
                </nav>
            </ScrollArea>

            {/* SYSTEM FOOTER */}
            <div className="p-4 border-t border-white/5 shrink-0 bg-stone-950/20">
                <div className="flex items-center h-8">
                    <div className="flex items-center justify-center min-w-[48px] relative">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                        <div className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-30" />
                    </div>
                    <div
                        className={`flex flex-col transition-all duration-500 ${
                            isCollapsed
                                ? 'opacity-0 translate-x-4'
                                : 'opacity-100 translate-x-0 delay-200'
                        }`}
                    >
                        <span className="text-[10px] font-mono text-stone-200 leading-none uppercase tracking-tighter font-bold">
                            Node Online
                        </span>
                        <span className="text-[7px] font-mono text-stone-500 uppercase tracking-widest mt-1">
                            Prater Dispatch
                        </span>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;