import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { cartCount, cartSubtotal, lineKey, type CartLine } from "@/lib/cart";

const STORAGE_KEY = "saintvalle.cart.v1";

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotalCents: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addLine: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  removeLine: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readStorage(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (l): l is CartLine =>
        l && typeof l.productId === "number" && typeof l.size === "string" && typeof l.quantity === "number",
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setLines(readStorage());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Armazenamento indisponível (modo privado): a sacola segue apenas em memória.
    }
  }, [lines, hydrated]);

  const addLine = useCallback((line: Omit<CartLine, "quantity">, quantity = 1) => {
    setLines(current => {
      const key = lineKey(line);
      const existing = current.find(l => lineKey(l) === key);
      if (existing) {
        return current.map(l =>
          lineKey(l) === key ? { ...l, quantity: Math.min(99, l.quantity + quantity) } : l,
        );
      }
      return [...current, { ...line, quantity: Math.min(99, quantity) }];
    });
    setIsOpen(true);
    toast.success("Adicionado à sacola", { description: `${line.name} · ${line.size}` });
  }, []);

  const removeLine = useCallback((key: string) => {
    setLines(current => current.filter(l => lineKey(l) !== key));
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    setLines(current =>
      current
        .map(l => (lineKey(l) === key ? { ...l, quantity: Math.max(0, Math.min(99, quantity)) } : l))
        .filter(l => l.quantity > 0),
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: cartCount(lines),
      subtotalCents: cartSubtotal(lines),
      isOpen,
      openCart,
      closeCart,
      addLine,
      removeLine,
      setQuantity,
      clear,
    }),
    [lines, isOpen, openCart, closeCart, addLine, removeLine, setQuantity, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart precisa estar dentro de CartProvider");
  return ctx;
}
