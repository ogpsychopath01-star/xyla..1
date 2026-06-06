const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'guildMemberAdd',
  async execute(client, member) {
    const { guild, user } = member;

    // Welcome message
    const wCfg = client.db.prepare('SELECT * FROM welcome_config WHERE guild_id = ?').get(guild.id);
    if (wCfg && wCfg.enabled && wCfg.channel_id) {
      const ch = guild.channels.cache.get(wCfg.channel_id);
      if (ch) {
        const msg = (wCfg.message || 'Welcome {user} to **{server}**!')
          .replace(/{user}/g, member.toString())
          .replace(/{username}/g, user.username)
          .replace(/{server}/g, guild.name)
          .replace(/{membercount}/g, guild.memberCount)
          .replace(/{tag}/g, user.tag);

        if (wCfg.embed) {
          const e = new EmbedBuilder()
            .setTitle(`Welcome to ${guild.name}!`)
            .setDescription(msg)
            .setColor(wCfg.color || 0x5865F2)
            .setThumbnail(user.displayAvatarURL({ dynamic: true }))
            .setFooter({ text: `Member #${guild.memberCount}` })
            .setTimestamp();
          await ch.send({ embeds: [e] }).catch(() => {});
        } else {
          await ch.send(msg).catch(() => {});
        }
      }
    }

    // Auto-roles
    const roles = client.db.prepare('SELECT role_id FROM welcome_roles WHERE guild_id = ?').all(guild.id);
    for (const { role_id } of roles) {
      const role = guild.roles.cache.get(role_id);
      if (role) await member.roles.add(role).catch(() => {});
    }

    // Invite tracking
    const invCfg = client.db.prepare('SELECT * FROM invite_config WHERE guild_id = ?').get(guild.id);
    if (invCfg && invCfg.enabled) {
      try {
        const invites = await guild.invites.fetch();
        const cachedInvites = client.inviteCache?.get(guild.id) || new Map();
        const usedInvite = invites.find(i => cachedInvites.get(i.code) < i.uses);
        client.inviteCache = client.inviteCache || new Map();
        client.inviteCache.set(guild.id, new Map(invites.map(i => [i.code, i.uses])));

        if (usedInvite?.inviter) {
          const inviterId = usedInvite.inviter.id;
          client.db.prepare('INSERT INTO invites (guild_id, user_id, total, real) VALUES (?, ?, 1, 1) ON CONFLICT(guild_id, user_id) DO UPDATE SET total = total + 1, real = real + 1').run(guild.id, inviterId);
          client.db.prepare('INSERT INTO invite_tracker (guild_id, invitee_id, inviter_id) VALUES (?, ?, ?)').run(guild.id, user.id, inviterId);

          if (invCfg.channel_id) {
            const ch = guild.channels.cache.get(invCfg.channel_id);
            if (ch) {
              const inviterData = client.db.prepare('SELECT * FROM invites WHERE guild_id = ? AND user_id = ?').get(guild.id, inviterId);
              const invMsg = (invCfg.message || '{user} joined using {inviter}\'s invite! They now have {count} invites.')
                .replace('{user}', member.toString())
                .replace('{inviter}', usedInvite.inviter.toString())
                .replace('{count}', inviterData?.real || 1);
              await ch.send(invMsg).catch(() => {});
            }
          }
        }
      } catch (e) {}
    }

    // Log
    await sendLog(client, guild, 'member_join', new EmbedBuilder()
      .setTitle('📥 Member Joined')
      .setDescription(`${member} **${user.tag}**`)
      .setThumbnail(user.displayAvatarURL({ dynamic: true }))
      .setColor(0x57F287)
      .addFields(
        { name: 'Account Created', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true },
        { name: 'Member Count', value: `${guild.memberCount}`, inline: true }
      ).setTimestamp().setFooter({ text: `ID: ${user.id}` }));
  },
};

async function sendLog(client, guild, event, embed) {
  try {
    const cfg = client.db.prepare('SELECT * FROM log_config WHERE guild_id = ?').get(guild.id);
    if (!cfg || !cfg.channel_id || !cfg[event]) return;
    const ch = guild.channels.cache.get(cfg.channel_id);
    if (ch) await ch.send({ embeds: [embed] }).catch(() => {});
  } catch (e) {}
}
