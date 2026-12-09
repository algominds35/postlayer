/** Re-export MCP tool handlers from the local package (single source of truth). */
export {
  MCP_CONSENT_NOTICE,
  mcpToolDefinitions,
  preparePostPayload,
  handleMcpTool,
  type ToolDefinition,
  type ToolCallResult,
  type PreparedPost,
} from "../../../packages/mcp-server/src/tools";
