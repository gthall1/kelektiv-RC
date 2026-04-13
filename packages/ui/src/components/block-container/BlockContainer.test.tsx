import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BlockContainer } from "./BlockContainer";

describe("BlockContainer", () => {
  it("toggles open/closed when the header is clicked", () => {
    render(
      <BlockContainer label="Contractor" defaultExpanded={false}>
        <p>body</p>
      </BlockContainer>
    );
    expect(screen.queryByText("body")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Contractor/ }));
    expect(screen.getByText("body")).toBeInTheDocument();
  });
});
