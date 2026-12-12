import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

interface SidebarContextValue {
    isOpen: boolean;
    toggle: () => void;
    setIsOpen: (open: boolean) => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

export const SidebarProvider = ({
                                    children,
                                    defaultOpen = true,
                                }: {
    children: ReactNode;
    defaultOpen?: boolean;
}) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    const toggle = useCallback(() => {
        setIsOpen((prev) => !prev);
    }, []);

    return (
        <SidebarContext.Provider value={{ isOpen, toggle, setIsOpen }}>
            {children}
        </SidebarContext.Provider>
    );
};

export const useSidebar = () => {
    const ctx = useContext(SidebarContext);
    if (!ctx) {
        throw new Error('useSidebar must be used inside a SidebarProvider');
    }
    return ctx;
};