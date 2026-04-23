import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Switch } from "./switch";

describe("Switch", () => {
  it("renders with role switch and default unchecked state", () => {
    render(<Switch aria-label="Toggle notifications" />);
    const el = screen.getByRole("switch", { name: "Toggle notifications" });
    expect(el).toBeInTheDocument();
    expect(el).toHaveAttribute("data-state", "unchecked");
  });

  it("renders checked when defaultChecked is set", () => {
    render(<Switch defaultChecked aria-label="Dark mode" />);
    expect(screen.getByRole("switch", { name: "Dark mode" })).toHaveAttribute(
      "data-state",
      "checked"
    );
  });

  it("applies semantic token classes for both states", () => {
    render(<Switch aria-label="t" />);
    const el = screen.getByRole("switch");
    expect(el.className).toMatch(/data-\[state=checked\]:bg-primary/);
    expect(el.className).toMatch(/data-\[state=unchecked\]:bg-input/);
  });
});
