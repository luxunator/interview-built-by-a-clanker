import type { CartItem as CartItemType } from "@acme/shared";
import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, it, vi } from "vitest";
import { CartItem } from "~/components/CartItem";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/personas/p-001">{children}</a>,
}));

it("disables decrement at one and allows it at higher quantities", () => {
  const item: CartItemType = {
    id: "cart-1",
    personaId: "p-001",
    quantity: 1,
    persona: {
      id: "p-001",
      name: "Refactor Rex",
      tagline: "Code reviewer",
      description: "Reviews code",
      avatarUrl: "/rex.png",
      specialty: "Engineering",
      capabilities: ["Code review"],
      price: 49.99,
      rating: 4.8,
      reviewCount: 234,
      tier: "Pro",
    },
  };
  const onUpdateQuantity = vi.fn();
  const onRemove = vi.fn();
  const { rerender } = render(
    <CartItem item={item} onUpdateQuantity={onUpdateQuantity} onRemove={onRemove} />,
  );

  const decrement = screen.getByRole("button", { name: "-" });
  expect(decrement).toBeDisabled();
  fireEvent.click(decrement);
  expect(onUpdateQuantity).not.toHaveBeenCalled();

  rerender(
    <CartItem item={{ ...item, quantity: 2 }} onUpdateQuantity={onUpdateQuantity} onRemove={onRemove} />,
  );
  expect(decrement).toBeEnabled();
  fireEvent.click(decrement);
  expect(onUpdateQuantity).toHaveBeenCalledWith(1);
});
