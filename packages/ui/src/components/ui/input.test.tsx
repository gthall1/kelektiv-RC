import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Input } from "./input";

describe("Input", () => {
  it("renders a text input with the placeholder", () => {
    render(<Input placeholder="Type here" />);
    expect(screen.getByPlaceholderText("Type here")).toBeInTheDocument();
  });

  it("applies semantic token classes, not inline hex", () => {
    render(<Input data-testid="input" placeholder="x" />);
    const el = screen.getByTestId("input");
    expect(el.className).toMatch(/\bbg-background\b/);
    expect(el.className).toMatch(/\btext-foreground\b/);
    expect(el.className).toMatch(/\bborder-input\b/);
  });

  it("respects the disabled attribute", () => {
    render(<Input disabled placeholder="locked" />);
    expect(screen.getByPlaceholderText("locked")).toBeDisabled();
  });
});
