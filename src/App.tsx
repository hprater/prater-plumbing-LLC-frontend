import { useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { auth } from "./lib/firebase";
import { LoginPage } from "./pages/LoginPage";
import { OpsDashboard } from "./pages/OpsDashboard";

function App() {
    const [user, setUser] = useState<User | null>(null);
    const [authReady, setAuthReady] = useState(false);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setAuthReady(true);
        });
        return unsubscribe;
    }, []);

    if (!authReady) {
        return (
            <TooltipProvider>
                <div className="min-h-screen bg-stone-950 text-stone-400 flex items-center justify-center font-mono text-xs uppercase tracking-widest">
                    Verifying session...
                </div>
                <Toaster />
            </TooltipProvider>
        );
    }

    return (
        <TooltipProvider>
            {user ? <OpsDashboard /> : <LoginPage />}
            <Toaster />
        </TooltipProvider>
    );
}

export default App;