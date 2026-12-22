import { describe, expect, it } from "vitest";
import { render } from "../../../../common/nunjucks/render.js";

describe("timeline-item-title", () => {
  it("renders case assigned view", () => {
    const component = render("timeline-item-title", {
      eventType: "CASE_ASSIGNED",
      description: "Case assigned",
      data: { assignedTo: { name: "Mickey Mouse" } },
    });
    expect(component).toMatchSnapshot();
  });

  it("renders an email request with the email's name", () => {
    const component = render("timeline-item-title", {
      eventType: "EMAIL_REQUESTED",
      description: "Agreement offer email requested",
      data: {
        commsCode: "AGREEMENT_OFFERED",
        notificationId: "dc0d147b-c18e-4610-93e7-b4019a63ade8",
      },
    });

    expect(component).toContain("Agreement offer email requested");
    expect(component).not.toContain("AGREEMENT_OFFERED");
  });

  it("renders other view", () => {
    const component = render("timeline-item-title", {
      eventType: "NOTE_ADDED",
      description: "Note added",
    });

    expect(component).toMatchSnapshot();
  });
});
