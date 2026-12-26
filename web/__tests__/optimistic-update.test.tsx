import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Dashboard } from "@/components/dashboard";
import { isoDay } from "@/lib/dates";

const json = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body }) as Response;

test("a new loan appears at once and is rolled back when the API answers 409", async () => {
  let answer!: (r: Response) => void;
  global.fetch = jest.fn((url: string, init?: RequestInit) => {
    if (init?.method === "POST") return new Promise<Response>((resolve) => (answer = resolve));
    if (url.startsWith("/api/resources"))
      return Promise.resolve(json(200, { data: [{ id: 1, name: "VR headset", category: "Media", kind: "headset", description: "", location: "Lab", quantity: 3, available: 1 }] }));
    return Promise.resolve(json(200, { data: [] }));
  }) as unknown as typeof fetch;

  render(
    <QueryClientProvider client={new QueryClient()}>
      <Dashboard initialItem={null} />
    </QueryClientProvider>,
  );
  await userEvent.click(await screen.findByRole("radio", { name: "VR headset" }));
  await userEvent.click(screen.getByRole("button", { name: "One more" }));
  await userEvent.type(screen.getByLabelText("What is it for?"), "Usability study");
  await userEvent.type(screen.getByLabelText("Return by"), isoDay(3));
  await userEvent.click(screen.getByRole("button", { name: "Send request" }));

  // The API has not answered yet, and the loan is already in the list.
  const list = await screen.findByRole("list", { name: "Your loans" });
  expect(within(list).getByText("Usability study")).toBeInTheDocument();

  answer(json(409, { error: "NOT_ENOUGH_UNITS", message: "Not enough units left. Only 1 is available." }));

  expect(await screen.findByRole("alert")).toHaveTextContent("Not enough units left. Only 1 is available.");
  await waitFor(() => expect(screen.queryByText("Usability study")).not.toBeInTheDocument());
});
