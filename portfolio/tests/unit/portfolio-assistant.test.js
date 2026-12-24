import { describe, expect, it } from "vitest";
import { getAssistantKnowledgeResult, SYSTEM_KNOWLEDGE } from "@/lib/portfolioAssistant";

describe("current portfolio assistant", () => {
  it("identifies the assistant and keeps unvalidated claims out of its instructions", () => {
    expect(SYSTEM_KNOWLEDGE).toContain("automated assistant");
    expect(SYSTEM_KNOWLEDGE).toContain("Relay Ops");
    expect(SYSTEM_KNOWLEDGE).toContain("French (C1/C2)");
    expect(SYSTEM_KNOWLEDGE).not.toMatch(/example projects/i);
  });
  it("presents the live study cases honestly in every language", () => {
    for (const [query, lang] of [["Tell me about your projects", "en"], ["Parle-moi de tes projets", "fr"], ["Me conta dos projetos", "pt"], ["Háblame de tus proyectos", "es"]]) {
      const reply = getAssistantKnowledgeResult(query, lang).reply;
      expect(reply).toMatch(/Relay Ops|System-to-Code|PMS Check-in/);
      expect(reply).not.toMatch(/Harbor|Waypoint|Atlas|Tessera|example project/i);
    }
  });
  it("reports languages without B2 self-downgrade labels", () => {
    const answer = getAssistantKnowledgeResult("Quais idiomas Breno fala?", "pt");
    expect(answer.reply).toContain("C1/C2");
    expect(answer.reply).not.toMatch(/B2|italiano/i);
  });
  it("does not promote the temporarily hidden Taskroom", () => {
    const answer = getAssistantKnowledgeResult("Tell me about Taskroom", "en");
    expect(answer.reply).not.toMatch(/Taskroom/i);
    expect(answer.actions.some((action) => action.href.includes("taskroom"))).toBe(false);
  });
  it("admits unknown information rather than inventing personal claims", () => {
    const answer = getAssistantKnowledgeResult("What is Breno's university degree?", "en");
    expect(answer.reply).toMatch(/automated portfolio assistant/i);
    expect(answer.reply).toMatch(/contact Breno directly/i);
  });
});
