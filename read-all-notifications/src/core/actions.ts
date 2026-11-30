import { getUnreadGuildIds } from "./read-state";

export async function markAllGuildsAsRead(): Promise<number> {
  const guildIds = await getUnreadGuildIds();

  if (guildIds.length === 0) {
    return 0;
  }

  await phoenix.discord.command("ack_guilds", {
    guild_ids: guildIds,
  });

  return guildIds.length;
}
