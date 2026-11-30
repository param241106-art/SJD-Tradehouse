import { render, screen, fireEvent } from "@testing-library/react";
import { EnquiryForm, validateField } from "./EnquiryForm";
describe("Enquiry forms", () => {
  it("shows inline errors and keeps an incomplete requirement on the first step", () => {
    render(<EnquiryForm kind="rfq" />);
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByLabelText("Grade / size")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(
      screen.getByRole("heading", { name: "Your requirement" }),
    ).toBeInTheDocument();
  });
  it("validates the Medjool minimum and GSTIN format", () => {
    expect(
      validateField(
        { name: "quantity", label: "Quantity", type: "number", min: 0.001 },
        "10",
        { product: "Egyptian Medjool dates" },
      ),
    ).toMatch("20 MT");
    expect(
      validateField({ name: "gstin", label: "GSTIN" }, "invalid", {}),
    ).toMatch("15-character");
  });
  it("prefills the Medjool product and exposes a clear unconfigured contact state", () => {
    const { unmount } = render(
      <EnquiryForm kind="rfq" product="Egyptian Medjool dates" />,
    );
    expect(screen.getByLabelText("Product")).toHaveValue(
      "Egyptian Medjool dates",
    );
    unmount();
    render(<EnquiryForm kind="contact" />);
    expect(
      screen.getByText("Online submission is awaiting activation."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Privacy policy" }),
    ).toHaveAttribute("href", "/privacy/");
  });
});
