import { Command } from "@commander-js/extra-typings";
import { pochiConfig } from "@getpochi/common/configuration";
import type { McpServerConfig } from "@getpochi/common/configuration";
import chalk from "chalk";

function getTransportType(config: McpServerConfig): string {
  if ("command" in config) {
    return "stdio";
  }
  if ("url" in config) {
    return "http";
  }
  return "unknown";
}

function getTransportDetails(config: McpServerConfig): string {
  if ("command" in config) {
    const args = config.args ? ` ${config.args.join(" ")}` : "";
    return `${config.command}${args}`;
  }
  if ("url" in config) {
    return config.url;
  }
  return "N/A";
}

export const mcpCommand = new Command("mcp")
  .description("Manage MCP (Model Context Protocol) servers")
  .addCommand(
    new Command("list")
      .description("List all configured MCP servers")
      .action(() => {
        const mcpServers = pochiConfig.value.mcp;

        if (!mcpServers || Object.keys(mcpServers).length === 0) {
          console.log(chalk.yellow("No MCP servers configured."));
          console.log(
            `\nTo add MCP servers, edit the configuration file at:\n  ${chalk.dim("~/.pochi/config.jsonc")}`
          );
          return;
        }

        console.log(chalk.bold("\nConfigured MCP Servers:\n"));

        const maxNameLength = Math.max(...Object.keys(mcpServers).map((k) => k.length));
        const nameHeader = "Name".padEnd(maxNameLength);
        const typeHeader = "Type".padEnd(8);
        const statusHeader = "Status".padEnd(10);
        const detailsHeader = "Details";

        console.log(
          chalk.gray(
            `${nameHeader}  ${typeHeader}  ${statusHeader}  ${detailsHeader}`
          )
        );
        console.log(chalk.gray("─".repeat(80)));

        for (const [name, config] of Object.entries(mcpServers)) {
          const transportType = getTransportType(config);
          const status = config.disabled ? chalk.red("disabled") : chalk.green("enabled");
          const details = getTransportDetails(config);

          const paddedName = name.padEnd(maxNameLength);
          const paddedType = transportType.padEnd(8);
          const paddedStatus = status.padEnd(10 + (status.includes("\x1b") ? 9 : 0)); // Account for color codes

          console.log(`${paddedName}  ${paddedType}  ${paddedStatus}  ${chalk.dim(details)}`);

          if (config.disabledTools && config.disabledTools.length > 0) {
            console.log(
              `${" ".repeat(maxNameLength + 2)}${chalk.dim("Disabled tools:")} ${config.disabledTools.join(", ")}`
            );
          }
        }

        console.log();
        console.log(chalk.dim(`Total: ${Object.keys(mcpServers).length} server(s)`));
      })
  );