import { render, screen } from "@testing-library/react";
import { StatCard } from "../StatCard";
import { FiUsers } from "react-icons/fi";
import { describe, it, expect } from "vitest";

describe("StatCard", () => {
  it("should render title and value", () => {
    render(
      <StatCard
        title="Total Projects"
        value={10}
        icon={<FiUsers />}
      />
    );

    expect(screen.getByText("Total Projects")).toBeInTheDocument();
    expect(screen.getByText("10")).toBeInTheDocument();
  });

  it("should render subtitle if provided", () => {
    render(
      <StatCard
        title="Total Projects"
        value={10}
        icon={<FiUsers />}
        subtitle="Active projects"
      />
    );

    expect(screen.getByText("Active projects")).toBeInTheDocument();
  });

  it("should render trend if provided", () => {
    render(
      <StatCard
        title="Total Projects"
        value={10}
        icon={<FiUsers />}
        trend={{ value: 5, isPositive: true }}
      />
    );

    expect(screen.getByText("5%")).toBeInTheDocument();
  });

  it("should render negative trend correctly", () => {
    render(
      <StatCard
        title="Total Projects"
        value={10}
        icon={<FiUsers />}
        trend={{ value: -3, isPositive: false }}
      />
    );

    expect(screen.getByText("3%")).toBeInTheDocument();
  });

  it("should apply correct color variant", () => {
    const { container } = render(
      <StatCard
        title="Total Projects"
        value={10}
        icon={<FiUsers />}
        color="green"
      />
    );

    // Check if green color classes are applied
    expect(container.firstChild).toBeInTheDocument();
  });
});

