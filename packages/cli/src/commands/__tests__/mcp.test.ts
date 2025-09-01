import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { mcpCommand } from "../mcp";
import { pochiConfig } from "@getpochi/common/configuration";
import type { PochiConfig } from "@getpochi/common/configuration";

// Mock chalk to remove color codes in tests
vi.mock("chalk", () => ({
  default: {
    bold: (str: string) => str,
    yellow: (str: string) => str,
    dim: (str: string) => str,
    gray: (str: string) => str,
    red: (str: string) => str,
    green: (str: string) => str,
  },
}));

describe("mcp list command", () => {
  const originalLog = console.log;
  let consoleOutput: string[] = [];

  beforeEach(() => {
    consoleOutput = [];
    console.log = vi.fn((...args) => {
      consoleOutput.push(args.join(" "));
    });
  });

  afterEach(() => {
    console.log = originalLog;
    vi.clearAllMocks();
  });

  it("should display message when no MCP servers are configured", () => {
    // Mock empty config
    vi.spyOn(pochiConfig, "value", "get").mockReturnValue({
      mcp: {},
    } as PochiConfig);

    // Find and execute the list command
    const listCommand = mcpCommand.commands.find((cmd) => cmd.name() === "list");
    listCommand?.parseAsync([], { from: "user" });

    expect(consoleOutput[0]).toContain("No MCP servers configured");
    expect(consoleOutput[1]).toContain("~/.pochi/config.jsonc");
  });

  it("should list configured MCP servers with stdio transport", () => {
    // Mock config with stdio server
    vi.spyOn(pochiConfig, "value", "get").mockReturnValue({
      mcp: {
        filesystem: {
          command: "npx",
          args: ["-y", "@modelcontextprotocol/server-filesystem", "~/Documents"],
          disabled: false,
        },
      },
    } as PochiConfig);

    const listCommand = mcpCommand.commands.find((cmd) => cmd.name() === "list");
    listCommand?.parseAsync([], { from: "user" });

    const output = consoleOutput.join("\n");
    expect(output).toContain("Configured MCP Servers");
    expect(output).toContain("filesystem");
    expect(output).toContain("stdio");
    expect(output).toContain("enabled");
    expect(output).toContain("npx -y @modelcontextprotocol/server-filesystem ~/Documents");
    expect(output).toContain("Total: 1 server(s)");
  });

  it("should list configured MCP servers with http transport", () => {
    // Mock config with http server
    vi.spyOn(pochiConfig, "value", "get").mockReturnValue({
      mcp: {
        weather: {
          url: "https://weather-mcp.example.com",
          headers: {
            Authorization: "Bearer token",
          },
        },
      },
    } as PochiConfig);

    const listCommand = mcpCommand.commands.find((cmd) => cmd.name() === "list");
    listCommand?.parseAsync([], { from: "user" });

    const output = consoleOutput.join("\n");
    expect(output).toContain("weather");
    expect(output).toContain("http");
    expect(output).toContain("enabled");
    expect(output).toContain("https://weather-mcp.example.com");
  });

  it("should show disabled status for disabled servers", () => {
    // Mock config with disabled server
    vi.spyOn(pochiConfig, "value", "get").mockReturnValue({
      mcp: {
        database: {
          command: "python",
          args: ["mcp_server.py"],
          disabled: true,
        },
      },
    } as PochiConfig);

    const listCommand = mcpCommand.commands.find((cmd) => cmd.name() === "list");
    listCommand?.parseAsync([], { from: "user" });

    const output = consoleOutput.join("\n");
    expect(output).toContain("database");
    expect(output).toContain("disabled");
  });

  it("should display disabled tools when present", () => {
    // Mock config with disabled tools
    vi.spyOn(pochiConfig, "value", "get").mockReturnValue({
      mcp: {
        database: {
          command: "python",
          args: ["mcp_server.py"],
          disabledTools: ["db_write", "db_delete"],
        },
      },
    } as PochiConfig);

    const listCommand = mcpCommand.commands.find((cmd) => cmd.name() === "list");
    listCommand?.parseAsync([], { from: "user" });

    const output = consoleOutput.join("\n");
    expect(output).toContain("Disabled tools:");
    expect(output).toContain("db_write, db_delete");
  });

  it("should handle multiple servers correctly", () => {
    // Mock config with multiple servers
    vi.spyOn(pochiConfig, "value", "get").mockReturnValue({
      mcp: {
        filesystem: {
          command: "npx",
          args: ["-y", "@modelcontextprotocol/server-filesystem"],
        },
        weather: {
          url: "https://weather-mcp.example.com",
        },
        database: {
          command: "python",
          args: ["server.py"],
          disabled: true,
        },
      },
    } as PochiConfig);

    const listCommand = mcpCommand.commands.find((cmd) => cmd.name() === "list");
    listCommand?.parseAsync([], { from: "user" });

    const output = consoleOutput.join("\n");
    expect(output).toContain("filesystem");
    expect(output).toContain("weather");
    expect(output).toContain("database");
    expect(output).toContain("Total: 3 server(s)");
  });
});