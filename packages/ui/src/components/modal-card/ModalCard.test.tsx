import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ModalCard } from "./ModalCard";

describe("ModalCard", () => {
  it("renders the title via SectionTitle", () => {
    render(<ModalCard title="License" />);
    expect(screen.getByRole("heading", { name: "License" })).toBeInTheDocument();
  });

  it("renders label/value rows when `rows` is provided", () => {
    render(
      <ModalCard
        title="License"
        rows={[
          { label: "Type", value: "Specialty" },
          { label: "Status", value: "Active" },
        ]}
      />
    );
    expect(screen.getByText("Type:")).toBeInTheDocument();
    expect(screen.getByText("Specialty")).toBeInTheDocument();
    expect(screen.getByText("Status:")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
  });

  it("renders children (the Card + {children} composition pattern)", () => {
    render(
      <ModalCard title="Notes">
        <span>Custom body content</span>
      </ModalCard>
    );
    expect(screen.getByText("Custom body content")).toBeInTheDocument();
  });

  it("composes on top of the shadcn Card primitive (no custom wrapper hex)", () => {
    const { container } = render(<ModalCard title="License" />);
    const root = container.firstChild as HTMLElement;
    // The outer element should carry Card's semantic token classes.
    expect(root.className).toMatch(/\bbg-card\b/);
    expect(root.className).toMatch(/\bborder-border\b/);
  });
});
