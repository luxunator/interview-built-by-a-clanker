import type { Persona } from "@acme/shared";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, it, vi } from "vitest";
import { PersonaCard } from "~/components/PersonaCard";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/personas/p-001">{children}</a>,
}));

it("shows the monthly price in dollars with two decimal places", () => {
  const persona: Persona = {
    id: "p-001",
    name: "Refactor Rex",
    tagline: "Code reviewer",
    description: "Reviews code",
    avatarUrl: "/rex.png",
    specialty: "Engineering",
    capabilities: ["Code review"],
    price: 49.9,
    rating: 4.8,
    reviewCount: 234,
    tier: "Pro",
  };

  render(<PersonaCard persona={persona} />);

  expect(screen.getByText("$49.90")).toHaveTextContent("$49.90/mo");
});
