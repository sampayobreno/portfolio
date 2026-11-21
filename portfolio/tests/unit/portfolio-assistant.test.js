import { describe, expect, it } from "vitest";
import { getAssistantKnowledgeResult, SYSTEM_KNOWLEDGE } from "@/lib/portfolioAssistant";

describe("current portfolio assistant", () => {
  it("identifies the assistant and keeps unvalidated claims out of its instructions", () => {
    expect(SYSTEM_KNOWLEDGE).toContain("automated assistant");
    expect(SYSTEM_KNOWLEDGE).toContain("concept projects");
    expect(SYSTEM_KNOWLEDGE).toContain("fictional");
    for (const name of ["Invoice Exceptions", "Address Correction", "One Pattern, Two Products"]) expect(SYSTEM_KNOWLEDGE).toContain(name);
    expect(SYSTEM_KNOWLEDGE).toContain("Figma library of the design system is pending");
    expect(SYSTEM_KNOWLEDGE).not.toMatch(/Harbor|Waypoint|Atlas|Tessera|example project/);
    expect(SYSTEM_KNOWLEDGE).not.toContain("Relay");
  });
  it("presents the three concept projects as fictional in every language, and not the retired examples", () => {
    for (const [query, lang, word] of [["Tell me about your projects", "en", "fictional"], ["Parle-moi de tes projets", "fr", "fictives"], ["Me conta dos projetos", "pt", "fictícios"], ["Háblame de tus proyectos", "es", "ficticios"]]) {
      const reply = getAssistantKnowledgeResult(query, lang).reply;
      expect(reply).toContain(word);
      for (const name of ["Invoice Exceptions", "Address Correction", "One Pattern, Two Products"]) expect(reply).toContain(name);
      expect(reply).not.toMatch(/Harbor|Waypoint|Atlas|Tessera|example|exemple|ejemplo|exemplo/i);
    }
  });
  it("calls the typed address \"dirección introducida\" in Spanish, not \"escrita\"", () => {
    const reply = getAssistantKnowledgeResult("Háblame de tus proyectos", "es").reply;
    expect(reply).toContain("dirección introducida");
    expect(reply).not.toContain("dirección escrita");
  });
  it("reports the confirmed language levels without suggesting legacy cases", () => {
    const answer = getAssistantKnowledgeResult("Quais idiomas Breno fala?", "pt");
    expect(answer.reply).toContain("espanhol B2");
    expect(answer.reply).toContain("italiano B1");
    expect(JSON.stringify(answer)).not.toMatch(/relay/i);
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
