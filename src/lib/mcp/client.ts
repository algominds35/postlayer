/** Re-export MCP HTTP client from the local package (single source of truth). */
export {
  PostLayerClient,
  clientFromEnv,
  type ApiResult,
  type PostLayerClientConfig,
} from "../../../packages/mcp-server/src/client";
