import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Chart } from "./Chart";

describe("Chart", () => {
  it("renders one polygon per series plus N rings", () => {
    const { container } = render(
      <Chart
        axes={["A", "B", "C", "D", "E", "F"]}
        rings={5}
        series={[
          { values: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5] },
          { values: [0.8, 0.8, 0.8, 0.8, 0.8, 0.8] },
        ]}
      />
    );
    // 5 ring polygons + 2 series polygons
    expect(container.querySelectorAll("polygon").length).toBe(7);
  });
});
