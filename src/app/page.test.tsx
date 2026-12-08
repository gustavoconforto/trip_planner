import { afterEach, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Page from "./page";

afterEach(cleanup);

test("home page renders its main heading", () => {
  render(<Page />);
  expect(screen.getByRole("heading", { level: 1 })).toBeDefined();
});

test("home page links to the trips area", () => {
  render(<Page />);
  const cta = screen.getByRole("link", { name: /start planning/i });
  expect(cta.getAttribute("href")).toBe("/trips");
});
