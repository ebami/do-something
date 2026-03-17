import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TownMap from "@/components/missionary-quest/TownMap";
import type { MissionLocation } from "@/lib/types";

const mockLocations: MissionLocation[] = [
  {
    id: "neighbor-house",
    name: "Ariel's House",
    description: "A friend cannot get to Sunday school.",
    npcName: "Ariel",
    task: {
      id: "offer-ride",
      type: "choice",
      promptText: "Help Ariel?",
      verseRefs: ["Matthew 25:40"],
      options: [
        { id: "ride", label: "Offer a ride", isCorrect: true },
        { id: "ignore", label: "Do nothing", isCorrect: false },
      ],
      resolutionText: "Help opens a way.",
    },
  },
  {
    id: "elderly-home",
    name: "Mrs. Henderson's House",
    description: "Elderly neighbor is lonely.",
    unlockedBy: ["neighbor-house"],
    npcName: "Mrs. Henderson",
    task: {
      id: "visit-elderly",
      type: "choice",
      promptText: "Visit?",
      verseRefs: ["Matthew 25:36"],
      options: [
        { id: "visit", label: "Visit her", isCorrect: true },
        { id: "wave", label: "Wave", isCorrect: false },
      ],
      resolutionText: "Visiting shows love.",
    },
  },
  {
    id: "park",
    name: "City Park",
    description: "A kid is alone.",
    unlockedBy: ["neighbor-house"],
    npcName: "Marcus",
    task: {
      id: "encourage-kid",
      type: "choice",
      promptText: "Help Marcus?",
      verseRefs: ["James 2:15-16"],
      options: [
        { id: "invite", label: "Invite", isCorrect: true },
        { id: "walk", label: "Walk by", isCorrect: false },
      ],
      resolutionText: "Reaching out shows love.",
    },
  },
  {
    id: "food-pantry",
    name: "Food Pantry",
    description: "Needs volunteers.",
    unlockedBy: ["elderly-home", "park"],
    npcName: "Pastor Williams",
    task: {
      id: "serve-pantry",
      type: "choice",
      promptText: "Help?",
      verseRefs: ["James 2:17"],
      options: [
        { id: "help", label: "Help!", isCorrect: true },
        { id: "busy", label: "Too busy", isCorrect: false },
      ],
      resolutionText: "Feeding the hungry serves Jesus.",
    },
  },
];

describe("TownMap", () => {
  it("renders all location names in map view", () => {
    render(
      <TownMap
        locations={mockLocations}
        completedIds={[]}
        unlockedIds={["neighbor-house"]}
        activeLocationId={null}
        onSelectLocation={() => {}}
        viewMode="map"
        onToggleView={() => {}}
      />
    );
    expect(screen.getByText("Ariel's House")).toBeInTheDocument();
    expect(screen.getByText("Mrs. Henderson's House")).toBeInTheDocument();
    expect(screen.getByText("City Park")).toBeInTheDocument();
    expect(screen.getByText("Food Pantry")).toBeInTheDocument();
  });

  it("renders all location names in list view", () => {
    render(
      <TownMap
        locations={mockLocations}
        completedIds={[]}
        unlockedIds={["neighbor-house"]}
        activeLocationId={null}
        onSelectLocation={() => {}}
        viewMode="list"
        onToggleView={() => {}}
      />
    );
    expect(screen.getByText("Ariel's House")).toBeInTheDocument();
    expect(screen.getByText("Mrs. Henderson's House")).toBeInTheDocument();
  });

  it("shows completion count", () => {
    render(
      <TownMap
        locations={mockLocations}
        completedIds={["neighbor-house"]}
        unlockedIds={["neighbor-house", "elderly-home", "park"]}
        activeLocationId={null}
        onSelectLocation={() => {}}
        viewMode="map"
        onToggleView={() => {}}
      />
    );
    expect(screen.getByText(/1 \/ 4 missions completed/)).toBeInTheDocument();
  });

  it("calls onSelectLocation when unlocked location is clicked", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(
      <TownMap
        locations={mockLocations}
        completedIds={[]}
        unlockedIds={["neighbor-house"]}
        activeLocationId={null}
        onSelectLocation={onSelect}
        viewMode="list"
        onToggleView={() => {}}
      />
    );
    // Click on Ariel's House (unlocked)
    const buttons = screen.getAllByRole("button");
    const arielButton = buttons.find((b) =>
      b.getAttribute("aria-label")?.includes("Ariel's House")
    );
    expect(arielButton).toBeTruthy();
    if (arielButton) {
      await user.click(arielButton);
    }
    expect(onSelect).toHaveBeenCalledWith("neighbor-house");
  });

  it("disables locked locations", () => {
    render(
      <TownMap
        locations={mockLocations}
        completedIds={[]}
        unlockedIds={["neighbor-house"]}
        activeLocationId={null}
        onSelectLocation={() => {}}
        viewMode="map"
        onToggleView={() => {}}
      />
    );
    // Find the Food Pantry button (locked because unlockedBy not met)
    const buttons = screen.getAllByRole("button");
    const pantryButton = buttons.find((b) =>
      b.getAttribute("aria-label")?.includes("Food Pantry")
    );
    expect(pantryButton).toBeTruthy();
    expect(pantryButton).toBeDisabled();
  });

  it("renders view toggle button", () => {
    render(
      <TownMap
        locations={mockLocations}
        completedIds={[]}
        unlockedIds={["neighbor-house"]}
        activeLocationId={null}
        onSelectLocation={() => {}}
        viewMode="map"
        onToggleView={() => {}}
      />
    );
    expect(
      screen.getByRole("button", { name: /Switch to list view/i })
    ).toBeInTheDocument();
  });

  it("calls onToggleView when toggle button is clicked", async () => {
    const onToggle = vi.fn();
    const user = userEvent.setup();
    render(
      <TownMap
        locations={mockLocations}
        completedIds={[]}
        unlockedIds={["neighbor-house"]}
        activeLocationId={null}
        onSelectLocation={() => {}}
        viewMode="map"
        onToggleView={onToggle}
      />
    );
    await user.click(
      screen.getByRole("button", { name: /Switch to list view/i })
    );
    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});
