const { EmbedBuilder } = require('discord.js');
module.exports = {
  name: 'guildMemberRemove',
  async execute(client, member) {
    const { guild, user } = member;
    const lCfg = client.db.prepare('SELECT * FROM leave_config WHERE guild_id = ?').get(guild.id);
    if (lCfg && lCfg.enabled && lCfg.channel_id) {
      const ch = guild.channels.cache.get(lCfg.channel_id);
      if (ch) {
        const msg = (lCfg.message || 'Goodbye **{username}**!')
          .replace(/{user}/g, member.toString()).replace(/{username}/g, user.username)
          .replace(/{server}/g, guild.name).replace(/{membercount}/g, guild.memberCount);
        await ch.send(msg).catch(() => {});
      }
    }
    // Invite tracking
    try {
      const tracker = client.db.prepare('SELECT inviter_id FROM invite_tracker WHERE guild_id = ? AND invitee_id = ?').get(guild.id, user.id);
      if (tracker) {
        client.db.prepare('UPDATE invites SET left = left + 1, real = real - 1 WHERE guild_id = ? AND user_id = ?').run(guild.id, tracker.inviter_id);
      }
    } catch (e) {}
    // Log
    const cfg = client.db.prepare('SELECT * FROM log_config WHERE guild_id = ?').get(guild.id);
    if (cfg && cfg.channel_id && cfg.member_leave) {
      const ch = guild.channels.cache.get(cfg.channel_id);
      if (ch) {
        const e = new EmbedBuilder().setTitle('📤 Member Left').setDescription(`${user.tag}`).setColor(0xED4245)
          .setThumbnail(user.displayAvatarURL({ dynamic: true }))
          .addFields({ name: 'Member Count', value: `${guild.memberCount}`, inline: true }).setTimestamp().setFooter({ text: `ID: ${user.id}` });
        await ch.send({ embeds: [e] }).catch(() => {});
      }
    }
  },
};
