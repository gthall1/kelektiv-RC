import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ContractorHeader } from "./ContractorHeader";

describe("ContractorHeader", () => {
  it("renders the contractor name and submission timestamp", () => {
    render(
      <ContractorHeader
        contractorName="BrightBuild Renovations"
        submittedLabel="Submitted 6 days ago"
      />
    );
    expect(screen.getByText("BrightBuild Renovations")).toBeInTheDocument();
    expect(screen.getByText("Submitted 6 days ago")).toBeInTheDocument();
  });

  it("calls onStarClick when the favourite button is clicked", () => {
    const onStar = vi.fn();
    render(
      <ContractorHeader
        contractorName="X"
        submittedLabel="now"
        onStarClick={onStar}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Favourite" }));
    expect(onStar).toHaveBeenCalledTimes(1);
  });
});
