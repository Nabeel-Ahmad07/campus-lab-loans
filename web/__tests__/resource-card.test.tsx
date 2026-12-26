import { render, screen } from "@testing-library/react";
import { ResourceCard } from "@/components/resource-card";
import type { Resource } from "@/lib/types";

const camera: Resource = { id: 11, name: "DSLR camera", category: "Media", kind: "camera", description: "", location: "Media Room", quantity: 4, available: 3 };

test("shows how many units are available and links to the detail page", () => {
  render(<ResourceCard resource={camera} />);
  expect(screen.getByText("3 of 4 available")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "DSLR camera" })).toHaveAttribute("href", "/resources/11");
});

test("says so when every unit is out on loan", () => {
  render(<ResourceCard resource={{ ...camera, available: 0 }} />);
  expect(screen.getByText("All out on loan")).toBeInTheDocument();
});
