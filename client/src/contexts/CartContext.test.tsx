// @vitest-environment jsdom
import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CartDrawer from "@/components/cart/CartDrawer";
import { CartProvider, useCart } from "@/contexts/CartContext";

vi.mock("wouter", async () => {
  const React = await import("react");
  return {
    Link: ({ href, children, ...props }: React.ComponentProps<"a">) =>
      React.createElement("a", { href, ...props }, children),
    useLocation: () => ["/produto/bermuda-prl-classic-red", () => undefined],
  };
});

function CartControls() {
  const { addLine, openCart, count } = useCart();
  return (
    <>
      <button
        type="button"
        onClick={() =>
          addLine({
            productId: 1,
            slug: "bermuda-prl-classic-red",
            name: "Bermuda PRL Classic Red",
            color: "Vermelho",
            size: "M",
            priceCents: 11990,
            image: "/products/bermuda-prl-classic-red-1.webp",
          })
        }
      >
        Adicionar produto de teste
      </button>
      <button type="button" onClick={openCart}>
        Abrir sacola
      </button>
      <output aria-label="Quantidade de itens">{count}</output>
    </>
  );
}

describe("drawer da sacola", () => {
  it("continua aberto depois de adicionar e pode fechar e reabrir pelo ícone", async () => {
    render(
      <CartProvider>
        <CartControls />
        <CartDrawer />
      </CartProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Adicionar produto de teste" }));

    expect(await screen.findByRole("dialog", { name: "Sacola de compras" })).toBeTruthy();
    expect(screen.getByText("Bermuda PRL Classic Red")).toBeTruthy();
    expect(screen.getByLabelText("Quantidade de itens").textContent).toBe("1");

    fireEvent.click(screen.getAllByRole("button", { name: "Fechar sacola" })[0]);
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Sacola de compras" })).toBeNull());

    fireEvent.click(screen.getByRole("button", { name: "Abrir sacola" }));
    expect(await screen.findByRole("dialog", { name: "Sacola de compras" })).toBeTruthy();
  });
});
