import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders app header", () => {
  render(<App />);
  expect(screen.getByText(/smart waste management/i)).toBeInTheDocument();
});

test("shows login and register links when logged out", () => {
  render(<App />);
  expect(screen.getByRole("link", { name: /login/i })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /register/i })).toBeInTheDocument();
});
