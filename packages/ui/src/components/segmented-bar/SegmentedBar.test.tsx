import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { SegmentedBar } from "./SegmentedBar";

const baseProps = {
  min: -100000,
  max: 100000,
  negativeFrom: -75000,
  positiveTo: 75000,
  ticks: [
    { value: -100000, label: "100k" },
    { value: -50000, label: "50k" },
    { value: 0, label: "0" },
    { value: 50000, label: "50k" },
    { value: 100000, label: "100k" },
  ],
};

describe("SegmentedBar", () => {
  it("renders all tick labels", () => {
    render(<SegmentedBar {...baseProps} />);
    expect(screen.getAllByText("100k")).toHaveLength(2);
    expect(screen.getAllByText("50k")).toHaveLength(2);
    expect(screen.getByText("0")).toBeInTheDocument();
  });

  it("exposes the variant on the wrapper element", () => {
    const { container, rerender } = render(<SegmentedBar {...baseProps} variant="default" />);
    expect(container.querySelector('[data-variant="default"]')).toBeInTheDocument();
    rerender(<SegmentedBar {...baseProps} variant="phase" />);
    expect(container.querySelector('[data-variant="phase"]')).toBeInTheDocument();
  });
});
