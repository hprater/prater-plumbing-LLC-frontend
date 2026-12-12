import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { collection, onSnapshot, query } from "firebase/firestore";
import { toast } from "sonner";
import { auth, db } from "../lib/firebase";
import { Navbar } from "../components/Navbar";
import { Sidebar } from "../components/Sidebar";
import { SidebarProvider } from "../context/SidebarContext";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ChatInterface } from "@/components/chat/ChatInterface";

interface InventoryItem {
    id: string;
    sku: string;
    name: string;
    category: "Pipe & Fittings" | "Valves & Fixtures" | "Heaters & Pumps";
    qtyOnHand: number;
    reorderPoint: number;
    unitCost: number;
}

export const OpsDashboard = () => {
    const [user, setUser] = useState<User | null>(null);
    const [activeTab, setActiveTab] = useState<
        "inventory" | "estimates" | "procurement"
    >("inventory");
    const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
    const [isLoadingInventory, setIsLoadingInventory] = useState(true);
    const [inventoryError, setInventoryError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [onlyLowStock, setOnlyLowStock] = useState(false);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
        });
        return unsubscribe;
    }, []);

    useEffect(() => {
        if (!user) {
            setInventoryItems([]);
            setInventoryError(null);
            setIsLoadingInventory(false);
            return;
        }

        setIsLoadingInventory(true);
        setInventoryError(null);

        const inventoryQuery = query(collection(db, "inventory"));
        const unsubscribe = onSnapshot(
            inventoryQuery,
            (snapshot) => {
                const rows: InventoryItem[] = snapshot.docs.map((docSnap) => {
                    const data = docSnap.data();
                    return {
                        id: docSnap.id,
                        sku: String(data.sku ?? ""),
                        name: String(data.name ?? ""),
                        category: (data.category ??
                            "Pipe & Fittings") as InventoryItem["category"],
                        qtyOnHand: Number(data.qtyOnHand ?? 0),
                        reorderPoint: Number(data.reorderPoint ?? 0),
                        unitCost: Number(data.unitCost ?? 0),
                    };
                });
                rows.sort((a, b) => a.sku.localeCompare(b.sku));
                setInventoryItems(rows);
                setInventoryError(null);
                setIsLoadingInventory(false);
            },
            (error) => {
                console.error("Firestore inventory listener error:", error);
                setInventoryError(`${error.code}: ${error.message}`);
                toast.error("Failed to load inventory from Firestore");
                setIsLoadingInventory(false);
            }
        );

        return unsubscribe;
    }, [user]);

    const filteredItems = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return inventoryItems.filter((item) => {
            const matchesQuery =
                !q ||
                item.name.toLowerCase().includes(q) ||
                item.sku.toLowerCase().includes(q) ||
                item.category.toLowerCase().includes(q);
            const matchesStock = !onlyLowStock || item.qtyOnHand <= item.reorderPoint;
            return matchesQuery && matchesStock;
        });
    }, [inventoryItems, searchQuery, onlyLowStock]);

    const reorderItems = useMemo(() => {
        return inventoryItems.filter((item) => item.qtyOnHand <= item.reorderPoint);
    }, [inventoryItems]);

    const totalInventoryValue = useMemo(() => {
        return inventoryItems.reduce(
            (sum, item) => sum + item.qtyOnHand * item.unitCost,
            0
        );
    }, [inventoryItems]);

    const handleSignOut = async () => {
        try {
            await signOut(auth);
            toast.success("Signed out");
        } catch (error) {
            toast.error("Could not sign out");
            console.error(error);
        }
    };

    const handleDraftPo = (item: InventoryItem) => {
        const suggestedQty = Math.max(item.reorderPoint * 2 - item.qtyOnHand, 1);
        toast.success(`Drafted PO for ${item.sku}`, {
            description: `Suggested order qty: ${suggestedQty} units ($${(
                suggestedQty * item.unitCost
            ).toLocaleString()})`,
        });
    };

    return (
        <SidebarProvider defaultOpen={true}>
            <div className="min-h-screen bg-stone-950 text-stone-100 relative overflow-x-hidden">
                <div className="absolute top-[-10%] left-[15%] w-[40%] h-[40%] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />

                <Navbar
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    userEmail={user?.email}
                    onSignOut={handleSignOut}
                />

                <div className="flex pt-20">
                    <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

                    <main className="flex-1 min-w-0 max-w-7xl mx-auto px-6 lg:px-12 pt-8 pb-16 space-y-8 relative z-10">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                            <div>
                                <p className="text-xs font-mono uppercase tracking-[0.2em] text-emerald-400">
                                    Operations Console // Cloud Run Agent Ready
                                </p>
                                <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-white mt-1">
                                    {activeTab === "inventory" && "Parts & Truck Inventory"}
                                    {activeTab === "estimates" && "Company Agent"}
                                    {activeTab === "procurement" && "Supply House Procurement"}
                                </h1>
                            </div>

                            <div className="flex items-center gap-3">
                <span className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-stone-300">
                  Stock Value:{" "}
                    <strong className="text-emerald-400">
                    ${totalInventoryValue.toLocaleString()}
                  </strong>
                </span>
                                <span className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-stone-300">
                  Low Stock:{" "}
                                    <strong className="text-amber-400">
                    {reorderItems.length}
                  </strong>
                </span>
                            </div>
                        </div>

                        {activeTab === "inventory" && (
                            <section className="dark-liquid-glass rounded-2xl p-6 space-y-5">
                                <div className="flex flex-col sm:flex-row gap-4 justify-between">
                                    <Input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search SKU or part (e.g., PEX-A, valve, water heater)..."
                                        className="w-full sm:max-w-md h-10 px-4 rounded-xl bg-stone-950/80 border-white/10 text-sm text-white placeholder:text-stone-500 focus-visible:border-emerald-400/50"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setOnlyLowStock((prev) => !prev)}
                                        className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all ${
                                            onlyLowStock
                                                ? "bg-amber-500/20 text-amber-300 border-amber-400/40"
                                                : "bg-white/5 text-stone-300 border-white/10 hover:bg-white/10"
                                        }`}
                                    >
                                        {onlyLowStock
                                            ? "Showing Reorder Alerts"
                                            : "Filter Low Stock"}
                                    </button>
                                </div>

                                <Separator className="bg-white/10" />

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
                                        {isLoadingInventory && (
                                            <tr>
                                                <td
                                                    colSpan={6}
                                                    className="py-8 text-center text-sm font-mono text-stone-400"
                                                >
                                                    Loading inventory from Firestore...
                                                </td>
                                            </tr>
                                        )}
                                        {!isLoadingInventory && inventoryError && (
                                            <tr>
                                                <td
                                                    colSpan={6}
                                                    className="py-8 text-center text-sm font-mono text-rose-400"
                                                >
                                                    Firestore listener error: {inventoryError}
                                                </td>
                                            </tr>
                                        )}
                                        {!isLoadingInventory &&
                                            !inventoryError &&
                                            filteredItems.map((item) => {
                                                const isLow = item.qtyOnHand <= item.reorderPoint;
                                                return (
                                                    <tr key={item.id} className="hover:bg-white/[0.02]">
                                                        <td className="py-3.5 pr-4 font-mono text-xs text-emerald-400">
                                                            {item.sku}
                                                        </td>
                                                        <td className="py-3.5 pr-4 font-medium text-white">
                                                            {item.name}
                                                        </td>
                                                        <td className="py-3.5 pr-4 text-stone-400">
                                                            {item.category}
                                                        </td>
                                                        <td className="py-3.5 pr-4">
                                                            <Badge
                                                                variant="outline"
                                                                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold ${
                                                                    isLow
                                                                        ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
                                                                        : "bg-emerald-500/10 text-emerald-300 border-emerald-400/20"
                                                                }`}
                                                            >
                                                                {item.qtyOnHand}
                                                            </Badge>
                                                        </td>
                                                        <td className="py-3.5 pr-4 font-mono text-xs text-stone-400">
                                                            {item.reorderPoint}
                                                        </td>
                                                        <td className="py-3.5 text-right font-mono text-stone-200">
                                                            ${item.unitCost}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        {!isLoadingInventory &&
                                            !inventoryError &&
                                            filteredItems.length === 0 && (
                                                <tr>
                                                    <td
                                                        colSpan={6}
                                                        className="py-8 text-center text-sm text-stone-400"
                                                    >
                                                        No parts match your current filter.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </section>
                        )}

                        {activeTab === "estimates" && (
                            <section className="w-full h-[calc(100vh-15.5rem)] min-h-[620px] flex flex-col">
                                <ChatInterface />
                            </section>
                        )}

                        {activeTab === "procurement" && (
                            <section className="dark-liquid-glass rounded-2xl p-6 space-y-5">
                                <p className="text-sm text-stone-300">
                                    Items at or below reorder threshold ({reorderItems.length}{" "}
                                    flagged):
                                </p>
                                <div className="divide-y divide-white/10">
                                    {reorderItems.map((item) => (
                                        <div
                                            key={item.id}
                                            className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                        >
                                            <div>
                                                <div className="flex items-center gap-2.5">
                          <span className="font-mono text-xs text-emerald-400">
                            {item.sku}
                          </span>
                                                    <span className="font-medium text-white">
                            {item.name}
                          </span>
                                                </div>
                                                <p className="text-xs font-mono text-stone-400 mt-1">
                                                    On Hand: {item.qtyOnHand} / Reorder Point:{" "}
                                                    {item.reorderPoint} · Unit Cost: ${item.unitCost}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleDraftPo(item)}
                                                className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-all"
                                            >
                                                Draft PO
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </main>
                </div>
            </div>
        </SidebarProvider>
    );
};