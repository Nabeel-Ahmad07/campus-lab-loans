import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BookingForm } from "@/components/booking-form";
import { HttpError } from "@/lib/http";
import type { Resource } from "@/lib/types";

const resources: Resource[] = [
  { id: 1, name: "Digital oscilloscope", category: "Measurement", kind: "oscilloscope", description: "", location: "Lab", quantity: 4, available: 1 },
];

test("shows validation messages for empty input and does not send the request", async () => {
  const onSubmit = jest.fn();
  render(<BookingForm resources={resources} onSubmit={onSubmit} />);

  await userEvent.click(screen.getByRole("button", { name: "Send request" }));

  expect(screen.getByText("Choose a piece of equipment.")).toBeVisible();
  expect(screen.getByText("Say what you need it for.")).toBeVisible();
  expect(screen.getByText("Choose a return date.")).toBeVisible();
  expect(onSubmit).not.toHaveBeenCalled();
});

test("shows the message returned by the API for a 409", () => {
  const message = 'Not enough units left. You asked for 3 of "Digital oscilloscope" and only 1 is available.';
  render(<BookingForm resources={resources} onSubmit={jest.fn()} error={new HttpError(409, message)} />);

  expect(screen.getByRole("alert")).toHaveTextContent(message);
});
