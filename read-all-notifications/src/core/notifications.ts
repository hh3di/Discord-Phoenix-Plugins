export interface UnreadNotification {
  guild_id?: unknown;
  channel_id?: unknown;
}

export function extractUnreadGuildIds(data: unknown): string[] {
  if (!Array.isArray(data)) {
    return [];
  }

  const guildIds = new Set<string>();

  for (const entry of data) {
    if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
      continue;
    }

    const notification = entry as UnreadNotification;
    const guildId = notification.guild_id;

    if (typeof guildId !== "string" || guildId.length === 0) {
      continue;
    }

    guildIds.add(guildId);
  }

  return [...guildIds];
}
