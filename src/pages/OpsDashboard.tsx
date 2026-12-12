import { useMemo, useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { Navbar } from '../components/Navbar';

interface InventoryItem {
    id: string;
    sku: string;
    name: string;
    category: 'Pipe & Fittings' | 'Valves & Fixtures' | 'Heaters & Pumps';
    qtyOnHand: number;
    reorderPoint: number;
    unitCost: number;
}

const INITIAL_INVENTORY: InventoryItem[] = [
    { id: '1', sku: 'PEX-A-075', name: '3/4" PEX-A Pipe (100ft Coil)', category: 'Pipe & Fittings', qtyOnHand: 6, reorderPoint: 8, unitCost: 64 },
    { id: '2', sku: 'BV-100-BRS', name: '1" Full-Port Brass Ball Valve', category: 'Valves & Fixtures', qtyOnHand: 19, reorderPoint: 10, unitCost: 22 },
    { id: '3', sku: 'WH-50-GAS', name: '50-Gal High-Recovery Gas Water Heater', category: 'Heaters & Pumps', qtyOnHand: 2, reorderPoint: 3, unitCost: 780 },
    { id: '4', sku: 'PVC-400-SW', name: '4" Schedule 40 DWV Elbow', category: 'Pipe & Fittings', qtyOnHand: 34, reorderPoint: 15, unitCost: 7 },
];

export const OpsDashboard = () => {
    const [activeTab, setActiveTab] = useState<'inventory' | 'estimates' | 'procurement'>('inventory');
    const [searchQuery, setSearchQuery] = useState('');
    const [onlyLowStock, setOnlyLowStock] = useState(false);

    const filteredItems = useMemo(() => {
        return INITIAL_INVENTORY.filter((item) => {
            const matchesQuery =
                item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.sku.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStock = !onlyLowStock || item.qtyOnHand <= item.reorderPoint;
            return matchesQuery && matchesStock;
        });
    }, [searchQuery, onlyLowStock]);

    const totalInventoryValue = useMemo(() => {
        return INITIAL_INVENTORY.reduce((sum, item) => sum + item.qtyOnHand * item.unitCost, 0);
    }, []);

    const lowStockCount = useMemo(() => {
        return INITIAL_INVENTORY.filter((item) => item.qtyOnHand <= item.reorderPoint).length;
    }, []);

    const handleSignOut = async () => {
        await signOut(auth);
    };

    return (
        <div className="min-h-screen bg-stone-950 text-stone-100 relative overflow-x-hidden">
            <div className="absolute top-[-10%] left-[15%] w-[40%] h-[40%] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />

            <Navbar
                activeTab={activeTab}
                onTabChange={setActiveTab}
                userEmail={auth.currentUser?.email}
                onSignOut={handleSignOut}
            />

            <main className="max-w-7xl mx-auto px-6 lg:px-12 pt-28 pb-16 space-y-8 relative z-10">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-mono uppercase tracking-[0.2em] text-emerald-400">
                            Operations Console // Cloud Run Agent Ready
                        </p>
                        <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-white mt-1">
                            {activeTab === 'inventory' && 'Parts & Truck Inventory'}
                            {activeTab === 'estimates' && 'Job Estimating & Quotes'}
                            {activeTab === 'procurement' && 'Supply House Procurement'}
                        </h1>
                    </div>

                    <div className="flex items-center gap-3">
            <span className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-stone-300">
              Stock Value: <strong className="text-emerald-400">${totalInventoryValue.toLocaleString()}</strong>
            </span>
                        <span className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-stone-300">
              Low Stock: <strong className="text-amber-400">{lowStockCount}</strong>
            </span>
                    </div>
                </div>

                {activeTab === 'inventory' && (
                    <section className="bg-stone-900/60 border border-white/10 rounded-2xl p-6 space-y-5">
                        <div className="flex flex-col sm:flex-row gap-4 justify-between">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search SKU or part (e.g., PEX-A, valve, water heater)..."
                                className="w-full sm:max-w-md px-4 py-2.5 rounded-xl bg-stone-950/80 border border-white/10 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-emerald-400/50"
                            />

                            <button
                                onClick={() => setOnlyLowStock((prev) => !prev)}
                                className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all ${
                                    onlyLowStock
                                        ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                                        : 'bg-white/5 text-stone-300 border-white/10 hover:bg-white/10'
                                }`}
                            >
                                {onlyLowStock ? 'Showing Reorder Alerts' : 'Filter Low Stock'}
                            </button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                <tr className="border-b border-white/10 text-[11px] font-mono uppercase tracking-wider text-stone-400">
                                    <th className="py-3 pr-4">SKU</th>
                                    <th className="py-3 pr-4">Item</th>
                                    <th className="py-3 pr-4">Category</th>
                                    <th className="py-3 pr-4">On Hand</th>
                                    <th className="py-3 pr-4">Reorder At</th>
                                    <th className="py-3 text-right">Unit Cost</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5 text-sm">
                                {filteredItems.map((item) => {
                                    const isLow = item.qtyOnHand <= item.reorderPoint;
                                    return (
                                        <tr key={item.id} className="hover:bg-white/[0.02]">
                                            <td className="py-3.5 pr-4 font-mono text-xs text-emerald-400">{item.sku}</td>
                                            <td className="py-3.5 pr-4 font-medium text-white">{item.name}</td>
                                            <td className="py-3.5 pr-4 text-stone-400">{item.category}</td>
                                            <td className="py-3.5 pr-4">
                          <span
                              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold ${
                                  isLow
                                      ? 'bg-amber-500/15 text-amber-300 border border-amber-400/30'
                                      : 'bg-emerald-500/10 text-emerald-300 border border-emerald-400/20'
                              }`}
                          >
                            {item.qtyOnHand}
                          </span>
                                            </td>
                                            <td className="py-3.5 pr-4 font-mono text-xs text-stone-400">{item.reorderPoint}</td>
                                            <td className="py-3.5 text-right font-mono text-stone-200">${item.unitCost}</td>
                                        </tr>
                                    );
                                })}
                                </tbody>
                            </table>
                        </div>
                    </section>
                )}

                {activeTab === 'estimates' && (
                    <section className="bg-stone-900/60 border border-white/10 rounded-2xl p-6">
                        <p className="text-sm text-stone-300">
                            Estimating workspace ready—connect your Cloud Run estimating agent endpoint here to generate labor, fixture, and material quotes.
                        </p>
                    </section>
                )}

                {activeTab === 'procurement' && (
                    <section className="bg-stone-900/60 border border-white/10 rounded-2xl p-6">
                        <p className="text-sm text-stone-300">
                            Procurement workspace ready—trigger supply house purchase orders for items below their reorder threshold.
                        </p>
                    </section>
                )}
            </main>
        </div>
    );
};