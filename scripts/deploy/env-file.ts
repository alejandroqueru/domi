export function fillEmptyValues(envText: string, values: Record<string, string>): { text: string; filled: string[] } {
  const filled: string[] = [];

  const lines = envText.split("\n").map((line) => {
    const [name, ...rest] = line.split("=");
    const value = name === undefined ? undefined : values[name.trim()];

    if (name === undefined || value === undefined || rest.join("=").trim() !== "") {
      return line;
    }

    filled.push(name.trim());

    return `${name.trim()}=${value}`;
  });

  return { text: lines.join("\n"), filled };
}
