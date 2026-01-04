const stage = process.env.SST_STAGE || "dev"

export default {
  url: stage === "production" ? "https://pinnacle-cli.ai" : `https://${stage}.pinnacle-cli.ai`,
  console: stage === "production" ? "https://pinnacle-cli.ai/auth" : `https://${stage}.pinnacle-cli.ai/auth`,
  email: "contact@anoma.ly",
  socialCard: "https://social-cards.sst.dev",
  github: "https://github.com/sst/pinnacle-cli",
  discord: "https://pinnacle-cli.ai/discord",
  headerLinks: [
    { name: "Home", url: "/" },
    { name: "Docs", url: "/docs/" },
  ],
}
