export interface Token {
  $value: string;
  $description?: string;
}

export interface TokenTree {
  [key: string]: Token | TokenTree;
}

export interface TokensJson {
  $description?: string;
  primitive: {
    color: Record<"neutral" | "terracotta" | "red" | "amber" | "green" | string, Record<string, Token>>;
    space: Record<string, Token>;
    font: {
      family: Record<string, Token>;
      size: Record<string, Token>;
      "line-height": Record<string, Token>;
      weight: Record<string, Token>;
    };
    radius: Record<string, Token>;
    "border-width": Record<string, Token>;
  };
  semantic: {
    light: SemanticTheme;
    dark: SemanticTheme;
  };
  density: {
    comfortable: Record<string, Token>;
    compact: Record<string, Token>;
  };
}

export interface SemanticTheme {
  color: TokenTree;
  shadow: Record<string, Token>;
}

/** Turns tokens.json into the contents of src/tokens.css. */
export function buildTokens(json: TokensJson): string;
