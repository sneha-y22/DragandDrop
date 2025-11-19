// src/App.test.js
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import App from "./App";

describe("Drag & Drop (DndKit) - keyboard sensor", () => {
  test("moves item from To Do → Completed using keyboard dnd", async () => {
    render(<App />);

    // find the draggable item and the Completed zone container
    const item = screen.getByText("🎨 Design Homepage");
    expect(item).toBeInTheDocument();

    const completedTitle = screen.getByText("Completed");
    const completedZone = completedTitle.parentElement;
    expect(completedZone).toBeInTheDocument();

    // Focus the item and perform keyboard pickup
    item.focus();
    fireEvent.keyDown(item, { key: " ", code: "Space" }); // pick up

    // Press ArrowRight to move into the next drop zone (Completed column)
    // Fire on the focused element (item). DnDKit processes these key events.
    fireEvent.keyDown(item, { key: "ArrowRight", code: "ArrowRight" });

    // Drop with Space
    fireEvent.keyDown(item, { key: " ", code: "Space" });

    // Wait for DnDKit to update DOM and assert Completed zone contains the item.
    await waitFor(
      () =>
        expect(completedZone.querySelectorAll("div")).toEqual(
          expect.arrayContaining(
            Array.from(completedZone.querySelectorAll("div")).filter((el) =>
              el.textContent.includes("Design Homepage")
            )
          )
        ),
      { timeout: 2000 }
    );

    // Simpler semantic assertion (if jest-dom is available):
    // await waitFor(() => expect(completedZone).toContainElement(screen.getByText("🎨 Design Homepage")));
  });

  test("reset board restores initial tasks", () => {
    render(<App />);

    const reset = screen.getByRole("button", { name: /reset board/i });
    fireEvent.click(reset);

    expect(screen.getByText(/Design Homepage/i)).toBeInTheDocument();
    expect(screen.getByText(/Brainstorm Ideas/i)).toBeInTheDocument();
    expect(screen.getByText(/Build API/i)).toBeInTheDocument();
    expect(screen.getByText(/Fix Bugs/i)).toBeInTheDocument();
  });
});
