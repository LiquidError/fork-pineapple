import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { QuickstartInitialView } from "@/components/quickstart/QuickstartInitialView";

describe("QuickstartInitialView", () => {
  const mockOnNewProject = vi.fn();
  const mockOnSelectTemplates = vi.fn();
  const mockOnStartWithAgent = vi.fn();
  const mockOnSelectLoad = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("Basic Rendering", () => {
    it("should render the Fork Pineapple title and logo", () => {
      render(
        <QuickstartInitialView
          onNewProject={mockOnNewProject}
          onSelectTemplates={mockOnSelectTemplates}
          onStartWithAgent={mockOnStartWithAgent}
          onSelectLoad={mockOnSelectLoad}
        />
      );

      expect(screen.getByText("Fork Pineapple")).toBeInTheDocument();
      expect(screen.getAllByAltText("").length).toBeGreaterThan(0); // Logo images
    });

    it("should render the site points in the pane", () => {
      render(
        <QuickstartInitialView
          onNewProject={mockOnNewProject}
          onSelectTemplates={mockOnSelectTemplates}
          onStartWithAgent={mockOnStartWithAgent}
          onSelectLoad={mockOnSelectLoad}
        />
      );

      expect(screen.getByText("Bring your own key")).toBeInTheDocument();
    });

    it("should render all four option buttons", () => {
      render(
        <QuickstartInitialView
          onNewProject={mockOnNewProject}
          onSelectTemplates={mockOnSelectTemplates}
          onStartWithAgent={mockOnStartWithAgent}
          onSelectLoad={mockOnSelectLoad}
        />
      );

      expect(screen.getByText("New project")).toBeInTheDocument();
      expect(screen.getByText("Open project")).toBeInTheDocument();
      expect(screen.getByText("Templates")).toBeInTheDocument();
      expect(screen.getByText("Start with Agent")).toBeInTheDocument();
    });

    it("should render option descriptions", () => {
      render(
        <QuickstartInitialView
          onNewProject={mockOnNewProject}
          onSelectTemplates={mockOnSelectTemplates}
          onStartWithAgent={mockOnStartWithAgent}
          onSelectLoad={mockOnSelectLoad}
        />
      );

      expect(screen.getByText("Start a new workflow")).toBeInTheDocument();
      expect(screen.getByText("From your Fork Pineapple folder")).toBeInTheDocument();
      expect(screen.getByText("Pre-built workflows")).toBeInTheDocument();
      expect(screen.getByText("Start with Agent")).toBeInTheDocument();
    });
  });

  describe("New Project Option", () => {
    it("should call onNewProject when clicked", () => {
      render(
        <QuickstartInitialView
          onNewProject={mockOnNewProject}
          onSelectTemplates={mockOnSelectTemplates}
          onStartWithAgent={mockOnStartWithAgent}
          onSelectLoad={mockOnSelectLoad}
        />
      );

      fireEvent.click(screen.getByText("New project"));

      expect(mockOnNewProject).toHaveBeenCalledTimes(1);
    });

    it("should display correct description for new project", () => {
      render(
        <QuickstartInitialView
          onNewProject={mockOnNewProject}
          onSelectTemplates={mockOnSelectTemplates}
          onStartWithAgent={mockOnStartWithAgent}
          onSelectLoad={mockOnSelectLoad}
        />
      );

      expect(screen.getByText("Start a new workflow")).toBeInTheDocument();
    });
  });

  describe("Open Project Option", () => {
    it("should call onSelectLoad when clicked", () => {
      render(
        <QuickstartInitialView
          onNewProject={mockOnNewProject}
          onSelectTemplates={mockOnSelectTemplates}
          onStartWithAgent={mockOnStartWithAgent}
          onSelectLoad={mockOnSelectLoad}
        />
      );

      fireEvent.click(screen.getByText("Open project"));

      expect(mockOnSelectLoad).toHaveBeenCalledTimes(1);
    });
  });

  describe("Templates Option", () => {
    it("should call onSelectTemplates when clicked", () => {
      render(
        <QuickstartInitialView
          onNewProject={mockOnNewProject}
          onSelectTemplates={mockOnSelectTemplates}
          onStartWithAgent={mockOnStartWithAgent}
          onSelectLoad={mockOnSelectLoad}
        />
      );

      fireEvent.click(screen.getByText("Templates"));

      expect(mockOnSelectTemplates).toHaveBeenCalledTimes(1);
    });
  });

  describe("Start with Agent Option", () => {
    it("should call onStartWithAgent when clicked", () => {
      render(
        <QuickstartInitialView
          onNewProject={mockOnNewProject}
          onSelectTemplates={mockOnSelectTemplates}
          onStartWithAgent={mockOnStartWithAgent}
          onSelectLoad={mockOnSelectLoad}
        />
      );

      fireEvent.click(screen.getByText("Start with Agent"));

      expect(mockOnStartWithAgent).toHaveBeenCalledTimes(1);
    });

    it("should display the shimmering New badge on the agent option", () => {
      render(
        <QuickstartInitialView
          onNewProject={mockOnNewProject}
          onSelectTemplates={mockOnSelectTemplates}
          onStartWithAgent={mockOnStartWithAgent}
          onSelectLoad={mockOnSelectLoad}
        />
      );

      expect(screen.getByText("New")).toHaveClass("nb-new-badge");
    });
  });

  describe("External Links", () => {
    it("should render Discord link with correct URL", () => {
      render(
        <QuickstartInitialView
          onNewProject={mockOnNewProject}
          onSelectTemplates={mockOnSelectTemplates}
          onStartWithAgent={mockOnStartWithAgent}
          onSelectLoad={mockOnSelectLoad}
        />
      );

      const issuesLink = screen.getByText("Issues").closest("a");
      expect(issuesLink).toHaveAttribute(
        "href",
        "https://github.com/LiquidError/fork-pineapple/issues"
      );
      expect(issuesLink).toHaveAttribute("target", "_blank");
      expect(issuesLink).toHaveAttribute("rel", "noopener noreferrer");
    });

    it("should render upstream link with correct URL", () => {
      render(
        <QuickstartInitialView
          onNewProject={mockOnNewProject}
          onSelectTemplates={mockOnSelectTemplates}
          onStartWithAgent={mockOnStartWithAgent}
          onSelectLoad={mockOnSelectLoad}
        />
      );

      const upstreamLink = screen.getByText("Upstream").closest("a");
      expect(upstreamLink).toHaveAttribute("href", "https://github.com/shrimbly/node-banana");
      expect(upstreamLink).toHaveAttribute("target", "_blank");
      expect(upstreamLink).toHaveAttribute("rel", "noopener noreferrer");
    });

    it("should render README link", () => {
      render(
        <QuickstartInitialView
          onNewProject={mockOnNewProject}
          onSelectTemplates={mockOnSelectTemplates}
          onStartWithAgent={mockOnStartWithAgent}
          onSelectLoad={mockOnSelectLoad}
        />
      );

      const readmeLink = screen.getByText("README").closest("a");
      expect(readmeLink).toHaveAttribute("href", "https://github.com/LiquidError/fork-pineapple#readme");
      expect(readmeLink).toHaveAttribute("target", "_blank");
      expect(readmeLink).toHaveAttribute("rel", "noopener noreferrer");
    });
  });

  describe("Bring In Row", () => {
    it("is left out when no handler is given", () => {
      render(
        <QuickstartInitialView
          onNewProject={mockOnNewProject}
          onSelectTemplates={mockOnSelectTemplates}
          onStartWithAgent={mockOnStartWithAgent}
          onSelectLoad={mockOnSelectLoad}
        />
      );

      expect(screen.queryByText("Bring in your projects")).not.toBeInTheDocument();
    });

    it("asks whether Fork Pineapple was used before and calls onBringIn", () => {
      const onBringIn = vi.fn();
      render(
        <QuickstartInitialView
          onNewProject={mockOnNewProject}
          onSelectTemplates={mockOnSelectTemplates}
          onStartWithAgent={mockOnStartWithAgent}
          onSelectLoad={mockOnSelectLoad}
          onBringIn={onBringIn}
        />
      );

      expect(screen.getByText("Used an earlier build?")).toBeInTheDocument();
      fireEvent.click(screen.getByText("Bring in your projects"));

      expect(onBringIn).toHaveBeenCalledTimes(1);
    });
  });

  describe("Accessibility", () => {
    it("should have all buttons as interactive button elements", () => {
      render(
        <QuickstartInitialView
          onNewProject={mockOnNewProject}
          onSelectTemplates={mockOnSelectTemplates}
          onStartWithAgent={mockOnStartWithAgent}
          onSelectLoad={mockOnSelectLoad}
        />
      );

      const buttons = screen.getAllByRole("button");
      // Should have 4 option buttons
      expect(buttons.length).toBe(4);
    });
  });
});
