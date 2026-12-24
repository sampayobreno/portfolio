import { detectQueryLanguage } from "./assistantKnowledge";

export { detectQueryLanguage };
export const SYSTEM_KNOWLEDGE = `You are an automated assistant for Breno Sampaio's portfolio, not Breno. Speak in the user's language and refer to Breno in the third person. Only state facts supported here. Breno is a Product Designer & Design Engineer based in Valencia, Spain. Base: Valencia, Spain · Remote EU / Spain / Hybrid Valencia. The three cases are live shipped interactive tools: Relay Ops, System-to-Code and PMS Check-in. They use synthetic operational data and must never be presented as named client work or with invented metrics. Languages: Portuguese (native) · French (C1/C2) · Spanish · English. Never describe French as fluent, bilingual or native. Contact: sampayobreno@gmail.com. LinkedIn: https://www.linkedin.com/in/brenossampaio. Do not invent employment history, credentials, outcomes, client work, opinions or other personal details. If information is unavailable, say so and suggest direct contact.`;

const responses = {
  en: {
    projects: "The three cases — Relay Ops, System-to-Code and PMS Check-in — are live interactive tools with synthetic operational data. They are not named client work and claim no invented metrics.",
    languages: "Breno's languages are Portuguese (native) · French (C1/C2) · Spanish · English.",
    contact: "You can contact Breno at **sampayobreno@gmail.com** or through the contact section.",
    practice: "Breno's practice focuses on Product Design, with frontend prototyping to explore interactions and states. His background includes multilingual operations.",
    fallback: "I’m an automated portfolio assistant. I can share the information available about Breno’s practice, languages and contact. For other questions, please contact Breno directly.",
    actionContact: "Contact Breno", prompts: ["What languages does Breno speak?", "How can I contact Breno?"]
  },
  fr: {
    projects: "Les trois cas — Relay Ops, System-to-Code et PMS Check-in — sont des outils interactifs live avec des données opérationnelles synthétiques. Ce n’est pas du travail client nommé et aucune métrique n’est inventée.",
    languages: "Les langues de Breno : portugais (langue maternelle) · français (C1/C2) · espagnol · anglais.",
    contact: "Vous pouvez contacter Breno à **sampayobreno@gmail.com** ou via la section contact.",
    practice: "La pratique de Breno est centrée sur le design produit et le prototypage frontend pour explorer les interactions et les états. Son parcours comprend des opérations multilingues.",
    fallback: "Je suis l’assistant automatisé du portfolio. Je peux partager les informations disponibles sur la pratique de Breno, ses langues et ses coordonnées. Pour toute autre question, contactez Breno directement.",
    actionContact: "Contacter Breno", prompts: ["Quelles langues parle Breno ?", "Comment contacter Breno ?"]
  },
  pt: {
    projects: "Os três cases — Relay Ops, System-to-Code e PMS Check-in — são ferramentas interativas ao vivo com dados operacionais sintéticos. Não são trabalho de cliente nomeado e não há métricas inventadas.",
    languages: "Idiomas de Breno: português (nativo) · francês (C1/C2) · espanhol · inglês.",
    contact: "Você pode falar com Breno pelo e-mail **sampayobreno@gmail.com** ou pela seção de contato.",
    practice: "A prática de Breno tem foco em Product Design e usa prototipagem frontend para explorar interações e estados. Sua trajetória inclui operações multilíngues.",
    fallback: "Sou o assistente automático do portfólio. Posso compartilhar as informações disponíveis sobre a prática de Breno, idiomas e contato. Para outras perguntas, entre em contato diretamente com ele.",
    actionContact: "Falar com Breno", prompts: ["Quais idiomas Breno fala?", "Como falar com Breno?"]
  },
  es: {
    projects: "Los tres casos — Relay Ops, System-to-Code y PMS Check-in — son herramientas interactivas en vivo con datos operativos sintéticos. No son trabajo de cliente nombrado y no hay métricas inventadas.",
    languages: "Idiomas de Breno: portugués (nativo) · francés (C1/C2) · español · inglés.",
    contact: "Puedes contactar con Breno en **sampayobreno@gmail.com** o mediante la sección de contacto.",
    practice: "La práctica de Breno se centra en Product Design y en el prototipado frontend para explorar interacciones y estados. Su trayectoria incluye operaciones multilingües.",
    fallback: "Soy el asistente automático del portafolio. Puedo compartir la información disponible sobre la práctica de Breno, idiomas y contacto. Para otras preguntas, contacta con Breno directamente.",
    actionContact: "Contactar con Breno", prompts: ["¿Qué idiomas habla Breno?", "¿Cómo contactar con Breno?"]
  }
};

export function getAssistantKnowledgeResult(query, lang = "en", history = []) {
  const detected = detectQueryLanguage(query || "", lang, history);
  const language = Object.hasOwn(responses, detected) ? detected : "en";
  const text = (query || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const topic = /project|projet|projeto|proyecto|case|portfolio|harbor|waypoint|atlas|tessera|relay/.test(text) ? "projects" : /language|langue|idioma|lingua|speak|parle|habla/.test(text) ? "languages" : /contact|contato|contacter|email|e-mail|correo/.test(text) ? "contact" : /practice|approach|work|trabalh|demarche|pratique|metod|habilidad|skill|competenc/.test(text) ? "practice" : "fallback";
  const c = responses[language];
  return { reply: c[topic], actions: [{ label: c.actionContact, href: "#contact", type: "anchor" }], followUps: c.prompts, detectedLang: language };
}
