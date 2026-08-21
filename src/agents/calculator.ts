import { AgentError, type Agent, type AgentRequest, type AgentResponse } from "./types.js";

type Token =
  | { kind: "number"; value: number }
  | { kind: "op"; value: "+" | "-" | "*" | "/" }
  | { kind: "paren"; value: "(" | ")" };

const PRECEDENCE: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2 };

function tokenize(expression: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < expression.length) {
    const char = expression[i]!;

    if (char === " " || char === "\t") {
      i += 1;
      continue;
    }

    if (char >= "0" && char <= "9") {
      let number = "";
      while (i < expression.length && /[0-9.]/.test(expression[i]!)) {
        number += expression[i];
        i += 1;
      }
      const value = Number(number);
      if (Number.isNaN(value)) {
        throw new AgentError(`Invalid number: "${number}"`);
      }
      tokens.push({ kind: "number", value });
      continue;
    }

    if (char === "+" || char === "-" || char === "*" || char === "/") {
      tokens.push({ kind: "op", value: char });
      i += 1;
      continue;
    }

    if (char === "(" || char === ")") {
      tokens.push({ kind: "paren", value: char });
      i += 1;
      continue;
    }

    throw new AgentError(`Unexpected character: "${char}"`);
  }

  return tokens;
}

/** Evaluate a simple arithmetic expression via the shunting-yard algorithm. */
export function evaluate(expression: string): number {
  const tokens = tokenize(expression);
  if (tokens.length === 0) {
    throw new AgentError("Empty expression");
  }

  const output: number[] = [];
  const operators: Token[] = [];

  const applyOperator = (): void => {
    const op = operators.pop();
    if (!op || op.kind !== "op") {
      throw new AgentError("Malformed expression");
    }
    const right = output.pop();
    const left = output.pop();
    if (right === undefined || left === undefined) {
      throw new AgentError("Malformed expression");
    }
    switch (op.value) {
      case "+":
        output.push(left + right);
        break;
      case "-":
        output.push(left - right);
        break;
      case "*":
        output.push(left * right);
        break;
      case "/":
        if (right === 0) {
          throw new AgentError("Division by zero");
        }
        output.push(left / right);
        break;
    }
  };

  for (const token of tokens) {
    if (token.kind === "number") {
      output.push(token.value);
    } else if (token.kind === "op") {
      while (
        operators.length > 0 &&
        operators[operators.length - 1]!.kind === "op" &&
        PRECEDENCE[(operators[operators.length - 1] as { value: string }).value]! >=
          PRECEDENCE[token.value]!
      ) {
        applyOperator();
      }
      operators.push(token);
    } else if (token.value === "(") {
      operators.push(token);
    } else {
      while (operators.length > 0 && operators[operators.length - 1]!.value !== "(") {
        applyOperator();
      }
      const open = operators.pop();
      if (!open || open.value !== "(") {
        throw new AgentError("Mismatched parentheses");
      }
    }
  }

  while (operators.length > 0) {
    const top = operators[operators.length - 1]!;
    if (top.kind === "paren") {
      throw new AgentError("Mismatched parentheses");
    }
    applyOperator();
  }

  if (output.length !== 1) {
    throw new AgentError("Malformed expression");
  }
  return output[0]!;
}

/** An agent that evaluates arithmetic expressions like "2 * (3 + 4)". */
export const calculatorAgent: Agent = {
  id: "calculator",
  description: "Evaluates arithmetic expressions with + - * / and parentheses.",
  handle(request: AgentRequest): AgentResponse {
    const result = evaluate(request.input);
    return { agent: this.id, output: String(result) };
  },
};
