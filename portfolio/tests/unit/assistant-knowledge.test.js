import { describe, it, expect } from "vitest";
import {
  getAssistantKnowledgeResult,
  getCuratedAssistantResponse,
  detectQueryLanguage,
  SYSTEM_KNOWLEDGE
} from "../../src/lib/assistantKnowledge";

describe("assistantKnowledge describes the three concept projects", () => {
  it("lists them in SYSTEM_KNOWLEDGE and in the curated work answer of every language, without the retired examples", () => {
    expect(SYSTEM_KNOWLEDGE).toContain("Invoice Exceptions");
    expect(SYSTEM_KNOWLEDGE).toContain("Figma library is still pending");
    expect(SYSTEM_KNOWLEDGE).not.toMatch(/Harbor|Waypoint|Atlas|Tessera|EXAMPLE projects/);
    for (const [query, lang] of [["tell me about your projects", "en"], ["parle-moi de tes projets", "fr"], ["fala dos teus projetos", "pt"], ["háblame de tus proyectos", "es"]]) {
      const answer = getCuratedAssistantResponse(query, lang);
      const text = JSON.stringify(answer);
      expect(text, lang).toContain("Invoice Exceptions");
      expect(text, lang).not.toMatch(/Harbor|Waypoint|Atlas|Tessera|projets d.exemple|projetos de exemplo|proyectos de ejemplo|example projects/i);
    }
  });
});

describe("assistantKnowledge base and intelligence", () => {
  it("includes rich theoretical foundations in SYSTEM_KNOWLEDGE", () => {
    expect(SYSTEM_KNOWLEDGE).toContain("STEVE JOBS & APPLE HIG");
    expect(SYSTEM_KNOWLEDGE).toContain("DIETER RAMS (10 PRINCIPLES FOR GOOD DESIGN)");
    expect(SYSTEM_KNOWLEDGE).toContain("DON NORMAN & COGNITIVE PSYCHOLOGY");
    expect(SYSTEM_KNOWLEDGE).toContain("JAKOB NIELSEN'S 10 USABILITY HEURISTICS & UX LAWS");
    expect(SYSTEM_KNOWLEDGE).toContain("DESIGN ENGINEERING & FUNCTIONAL PROTOTYPING");
  });

  it("detects languages accurately from user input and conversational greetings", () => {
    // Portuguese
    expect(detectQueryLanguage("bom dia")).toBe("pt");
    expect(detectQueryLanguage("boa tarde")).toBe("pt");
    expect(detectQueryLanguage("boa noite")).toBe("pt");
    expect(detectQueryLanguage("tudo bem?")).toBe("pt");
    expect(detectQueryLanguage("e aí")).toBe("pt");
    expect(detectQueryLanguage("opa")).toBe("pt");
    expect(detectQueryLanguage("o que você acha do steve jobs?")).toBe("pt");

    // Spanish
    expect(detectQueryLanguage("buenos dias")).toBe("es");
    expect(detectQueryLanguage("buenos días")).toBe("es");
    expect(detectQueryLanguage("buenas tardes")).toBe("es");
    expect(detectQueryLanguage("buenas noches")).toBe("es");
    expect(detectQueryLanguage("¿cuál es tu opinión sobre dieter rams y steve jobs?")).toBe("es");

    // French
    expect(detectQueryLanguage("bonjour")).toBe("fr");
    expect(detectQueryLanguage("bonsoir")).toBe("fr");
    expect(detectQueryLanguage("salut")).toBe("fr");
    expect(detectQueryLanguage("ça va")).toBe("fr");
    expect(detectQueryLanguage("quelle est ta vision du design chez apple ?")).toBe("fr");

    // English
    expect(detectQueryLanguage("good morning")).toBe("en");
    expect(detectQueryLanguage("what is your design philosophy?")).toBe("en");
  });

  it("answers greetings directly in the caller language", () => {
    const ptGreeting = getAssistantKnowledgeResult("bom dia", "en");
    expect(ptGreeting.reply).toContain("E aí! Sou o Breno");
    expect(ptGreeting.detectedLang).toBe("pt");
    expect(ptGreeting.actions[0].label).toBe("Como eu trabalho");

    const esGreeting = getAssistantKnowledgeResult("buenos dias", "en");
    expect(esGreeting.reply).toContain("¡Hola! Soy Breno");
    expect(esGreeting.detectedLang).toBe("es");
    expect(esGreeting.actions[0].label).toBe("Cómo trabajo");

    const frGreeting = getAssistantKnowledgeResult("bonjour", "en");
    expect(frGreeting.reply).toContain("Salut ! Je suis Breno");
    expect(frGreeting.detectedLang).toBe("fr");
    expect(frGreeting.actions[0].label).toBe("Ma démarche");

    const enGreeting = getAssistantKnowledgeResult("good morning", "en");
    expect(enGreeting.reply).toContain("Hey! I'm Breno");
    expect(enGreeting.detectedLang).toBe("en");
  });

  it("maintains conversational language across neutral follow-up turns", () => {
    const historyPT = [
      { sender: "user", text: "bom dia" },
      { sender: "assistant", text: "E aí! Sou o Breno..." }
    ];
    const followUp = getAssistantKnowledgeResult("Dieter Rams?", "en", historyPT);
    expect(followUp.detectedLang).toBe("pt");
    expect(followUp.reply).toContain("Dieter Rams");
    expect(followUp.reply).toContain("Weniger, aber besser");
  });

  it("answers Steve Jobs & Apple HIG inquiries in first person across languages", () => {
    const ptResult = getAssistantKnowledgeResult("O que você acha do Steve Jobs e da Apple?");
    expect(ptResult.reply).toContain("Steve Jobs");
    expect(ptResult.reply).toContain("Apple");
    expect(ptResult.reply).toMatch(/eu |minha |meu /i);
    expect(ptResult.actions.length).toBeGreaterThan(0);

    const enResult = getAssistantKnowledgeResult("What are the key Apple HIG principles?");
    expect(enResult.reply).toContain("Human Interface Guidelines");
    expect(enResult.reply).toContain("Clarity");

    const frResult = getAssistantKnowledgeResult("Que penses-tu de Steve Jobs et des Human Interface Guidelines ?");
    expect(frResult.reply).toContain("Steve Jobs");
    expect(frResult.reply).toContain("Human Interface Guidelines");

    const esResult = getAssistantKnowledgeResult("¿Cómo aplicas las reglas de Steve Jobs y Apple HIG?");
    expect(esResult.reply).toContain("Steve Jobs");
    expect(esResult.reply).toContain("Human Interface Guidelines");
  });

  it("answers UX heuristics & laws inquiries (Nielsen, Don Norman, UX Laws)", () => {
    const ptResult = getAssistantKnowledgeResult("Quais leis de ux e heurísticas de nielsen você usa?");
    expect(ptResult.reply).toContain("Jakob Nielsen");
    expect(ptResult.reply).toContain("Don Norman");
    expect(ptResult.reply).toContain("Fitts");

    const enResult = getAssistantKnowledgeResult("Explain your view on Nielsen heuristics and Don Norman affordances");
    expect(enResult.reply).toContain("Jakob Nielsen");
    expect(enResult.reply).toContain("Don Norman");
  });

  it("answers Dieter Rams principles inquiries", () => {
    const ptResult = getAssistantKnowledgeResult("O que você aprendeu com Dieter Rams?");
    expect(ptResult.reply).toContain("Dieter Rams");
    expect(ptResult.reply).toContain("Weniger, aber besser");

    const enResult = getAssistantKnowledgeResult("How does Dieter Rams influence your enterprise UX?");
    expect(enResult.reply).toContain("Dieter Rams");
    expect(enResult.reply).toContain("Less, but better");
  });

  it("answers Design Engineering and functional prototyping questions", () => {
    const ptResult = getAssistantKnowledgeResult("Por que ser Design Engineer e prototipar em código?");
    expect(ptResult.reply).toContain("Design Engineer");
    expect(ptResult.reply).toContain("React 19");
    expect(ptResult.reply).toContain("Figma");

    const enResult = getAssistantKnowledgeResult("Why should product designers build functional prototypes in React?");
    expect(enResult.reply).toContain("Design Engineer");
    expect(enResult.reply).toContain("Figma");
  });

  it("answers Accessibility (WCAG 2.1 AA) and inclusive ergonomics questions", () => {
    const ptResult = getAssistantKnowledgeResult("Como você aborda acessibilidade e WCAG?");
    expect(ptResult.reply).toContain("WCAG 2.1 AA");
    expect(ptResult.reply).toContain("Teclado");

    const enResult = getAssistantKnowledgeResult("How do you ensure accessibility and WCAG compliance?");
    expect(enResult.reply).toContain("WCAG 2.1 AA");
    expect(enResult.reply).toContain("Keyboard");
  });

  it("answers Design Systems and design tokens questions", () => {
    const ptResult = getAssistantKnowledgeResult("Como você estrutura design tokens e design system?");
    expect(ptResult.reply).toContain("Design System");
    expect(ptResult.reply).toContain("Tokens Globais");
    expect(ptResult.reply).toContain("Atomic Design");

    const enResult = getAssistantKnowledgeResult("Explain your architecture for design systems and tokens");
    expect(enResult.reply).toContain("Design System");
    expect(enResult.reply).toContain("Atomic Design");
  });

  it("answers Cognitive load and mental models questions", () => {
    const ptResult = getAssistantKnowledgeResult("Como você reduz a carga cognitiva em fluxos complexos?");
    expect(ptResult.reply).toContain("Carga Extrínseca");
    expect(ptResult.reply).toContain("Progressive Disclosure");

    const enResult = getAssistantKnowledgeResult("How do you minimize cognitive friction in complex interfaces?");
    expect(enResult.reply).toContain("Extraneous Load");
    expect(enResult.reply).toContain("Progressive Disclosure");
  });

  it("avoids substring trap (e.g. 'apple hig' should not trigger greeting 'hi')", () => {
    const result = getAssistantKnowledgeResult("apple hig rules");
    expect(result.reply).toContain("Human Interface Guidelines");
    expect(result.reply).not.toContain("I'm Breno, a Product Designer");
  });

  it("answers 'quais principios voce gosta mais' and 'que conceitos de design' in Portuguese with core principles", () => {
    const result1 = getAssistantKnowledgeResult("quais principios voce gosta mais");
    expect(result1.detectedLang).toBe("pt");
    expect(result1.reply).toContain("Dieter Rams");
    expect(result1.reply).toContain("Apple HIG");
    expect(result1.reply).toContain("Don Norman");

    const result2 = getAssistantKnowledgeResult("que conceitos de design", "en");
    expect(result2.detectedLang).toBe("pt");
    expect(result2.reply).toContain("Dieter Rams");
    expect(result2.reply).toContain("Apple HIG");
    expect(result2.reply).toContain("Don Norman");
  });

  it("answers English queries in English without false French or Portuguese detection", () => {
    const r1 = getAssistantKnowledgeResult("approach to design", "en");
    expect(r1.detectedLang).toBe("en");
    expect(r1.reply).toContain("frontline multilingual operations");

    const r2 = getAssistantKnowledgeResult("do you speak french", "en");
    expect(r2.detectedLang).toBe("en");
    expect(r2.reply).toContain("4 languages");

    const r3 = getAssistantKnowledgeResult("what are your design concepts", "en");
    expect(r3.detectedLang).toBe("en");
    expect(r3.reply).toContain("Dieter Rams");
  });

  it("synthesizes thoughtful answers for open-ended questions without falling back to robotic greeting", () => {
    const result = getAssistantKnowledgeResult("o que você acha da evolução do design moderno?");
    expect(result.reply).not.toContain("Sou o Breno, **Product Designer & Frontend Prototyper** baseado em Valência, Espanha, com 8 anos de estrada em operações multilíngues.");
    expect(result.reply).toContain("Product Designer & Frontend Prototyper");
    expect(result.reply).toContain("React 19");
  });

  it("getCuratedAssistantResponse returns clean reply string", () => {
    const reply = getCuratedAssistantResponse("What is your approach to design?");
    expect(typeof reply).toBe("string");
    expect(reply.length).toBeGreaterThan(50);
  });
});
