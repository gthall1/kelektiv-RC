import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BidsTableCard } from "./BidsTableCard";

describe("BidsTableCard", () => {
  const base = {
    companyName: "BrightBuild Renovations",
    location: "San Francisco, CA",
    rating: 4.5,
    status: "Complete submission",
    submittedLabel: "Submitted 2 days ago",
  };

  it("renders the company name and location", () => {
    render(<BidsTableCard {...base} />);
    expect(
      screen.getByRole("heading", { name: "BrightBuild Renovations" })
    ).toBeInTheDocument();
    expect(screen.getByText("San Francisco, CA")).toBeInTheDocument();
  });

  it("renders the questions-pending pending-pill when provided", () => {
    render(<BidsTableCard {...base} questionsPending={2} />);
    expect(screen.getByText("Questions/notes pending")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("omits the pending pill when questionsPending is undefined", () => {
    render(<BidsTableCard {...base} />);
    expect(screen.queryByText("Questions/notes pending")).not.toBeInTheDocument();
  });

  it("renders the selection checkbox with proper aria-label", () => {
    render(<BidsTableCard {...base} />);
    expect(
      screen.getByRole("checkbox", { name: "Select BrightBuild Renovations" })
    ).toBeInTheDocument();
  });

  it("renders the Shortlist and View Bid buttons", () => {
    render(<BidsTableCard {...base} />);
    expect(screen.getByRole("button", { name: /Shortlist/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /View Bid/ })).toBeInTheDocument();
  });

  it("renders the BrightBuildLogo placeholder when no logoSrc is provided", () => {
    const { container } = render(<BidsTableCard {...base} />);
    expect(container.querySelector("[data-pending-asset='true']")).toBeInTheDocument();
  });
});
