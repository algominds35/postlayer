export const marketingNav = [
  { href: "/features", label: "Features" },
  { href: "/platforms", label: "Platforms" },
  { href: "/pricing", label: "Pricing" },
  { href: "/docs", label: "Docs" },
  { href: "/integrations", label: "Integrations" },
] as const;

export const marketingFooter = {
  product: [
    { href: "/features", label: "Features" },
    { href: "/pricing", label: "Pricing" },
    { href: "/platforms", label: "Supported platforms" },
    { href: "/social-media-api", label: "Social Media API" },
    { href: "/integrations", label: "Integrations" },
    { href: "/mcp", label: "MCP server" },
    { href: "/tools", label: "Free tools" },
  ],
  developers: [
    { href: "/docs", label: "Documentation" },
    { href: "/api-reference", label: "API reference" },
    { href: "/docs/mcp", label: "MCP" },
    { href: "/integrations/n8n", label: "n8n" },
    { href: "/integrations/make", label: "Make" },
    { href: "/integrations/zapier", label: "Zapier" },
    { href: "/changelog", label: "Changelog" },
    { href: "/blog", label: "Blog" },
  ],
  company: [
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
    { href: "/privacy", label: "Privacy" },
    { href: "/terms", label: "Terms" },
    { href: "/data-deletion", label: "Data deletion" },
  ],
} as const;

export const dashboardNav = [
  { href: "/dashboard", label: "Overview", icon: "LayoutDashboard" },
  { href: "/dashboard/accounts", label: "Connected Accounts", icon: "Link2" },
  { href: "/dashboard/create", label: "Create Post", icon: "PenSquare" },
  { href: "/dashboard/calendar", label: "Publishing Calendar", icon: "Calendar" },
  { href: "/dashboard/scheduled", label: "Scheduled Posts", icon: "Clock" },
  { href: "/dashboard/history", label: "Post History", icon: "History" },
  { href: "/dashboard/media", label: "Media Library", icon: "Image" },
  { href: "/dashboard/api-keys", label: "API Keys", icon: "KeyRound" },
  { href: "/dashboard/playground", label: "API Playground", icon: "Terminal" },
  { href: "/dashboard/logs", label: "API Request Logs", icon: "ScrollText" },
  { href: "/dashboard/webhooks", label: "Webhooks", icon: "Webhook" },
  { href: "/dashboard/analytics", label: "Analytics", icon: "BarChart3" },
  { href: "/dashboard/billing", label: "Usage and Billing", icon: "CreditCard" },
  { href: "/dashboard/team", label: "Team Members", icon: "Users" },
  { href: "/dashboard/settings", label: "Settings", icon: "Settings" },
] as const;
