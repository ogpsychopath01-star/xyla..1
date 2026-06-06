const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, AuditLogEvent } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('antinuke').setDescription('Manage AntiNuke protection')
    .addSubcommand(s => s.setName('enable').setDescription('Enable AntiNuke'))
    .addSubcommand(s => s.setName('disable').setDescription('Disable AntiNuke'))
    .addSubcommand(s => s.setName('status').setDescription('View AntiNuke config'))
    .addSubcommand(s => s.setName('set').setDescription('Configure a protection module')
      .addStringOption(o => o.setName('module').setDescription('Module').setRequired(true).addChoices(
        { name: 'Anti-Ban', value: 'anti_ban' }, { name: 'Anti-Kick', value: 'anti_kick' },
        { name: 'Anti-Channel Delete', value: 'anti_channel_delete' }, { name: 'Anti-Role Delete', value: 'anti_role_delete' },
        { name: 'Anti-Webhook', value: 'anti_webhook' }, { name: 'Anti-Bot', value: 'anti_bot' }
      ))
      .addBooleanOption(o => o.setName('enabled').setDescription('Enable/disable').setRequired(true)))
    .addSubcommand(s => s.setName('punishment').setDescription('Set punishment for nukers')
      .addStringOption(o => o.setName('type').setDescription('Punishment').setRequired(true).addChoices(
        { name: 'Ban', value: 'ban' }, { name: 'Kick', value: 'kick' }, { name: 'Strip Roles', value: 'strip' }
      )))
    .addSubcommand(s => s.setName('threshold').setDescription('Set action threshold').addIntegerOption(o => o.setName('count').setDescription('Actions before punishment (1-10)').setMinValue(1).setMaxValue(10).setRequired(true)))
    .addSubcommand(s => s.setName('whitelist').setDescription('Manage AntiNuke whitelist')
      .addStringOption(o => o.setName('action').setDescription('Action').setRequired(true).addChoices({ name: 'add', value: 'add' }, { name: 'remove', value: 'remove' }, { name: 'list', value: 'list' }))
      .addUserOption(o => o.setName('user').setDescription('User to whitelist/remove')))
    .addSubcommand(s => s.setName('log').setDescription('Set log channel').addChannelOption(o => o.setName('channel').setDescription('Log channel').setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  userPerms: ['Administrator'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const db = client.db;
    const gid = interaction.guild.id;

    if (interaction.user.id !== interaction.guild.ownerId && !db.prepare('SELECT 1 FROM whitelist WHERE guild_id = ? AND user_id = ?').get(gid, interaction.user.id))
      return interaction.reply({ content: '❌ Only the server owner can configure AntiNuke.', ephemeral: true });

    if (sub === 'enable') {
      db.prepare('INSERT OR REPLACE INTO antinuke_config (guild_id, enabled) VALUES (?, 1) ON CONFLICT(guild_id) DO UPDATE SET enabled = 1').run(gid);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ AntiNuke Enabled').setColor(0x57F287).setDescription('Your server is now protected against nukers!').setTimestamp()] });
    }
    if (sub === 'disable') {
      db.prepare('UPDATE antinuke_config SET enabled = 0 WHERE guild_id = ?').run(gid);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('❌ AntiNuke Disabled').setColor(0xED4245).setTimestamp()] });
    }
    if (sub === 'status') {
      const cfg = db.prepare('SELECT * FROM antinuke_config WHERE guild_id = ?').get(gid) || {};
      const wl = db.prepare('SELECT user_id FROM antinuke_whitelist WHERE guild_id = ?').all(gid);
      const e = new EmbedBuilder().setTitle('🔰 AntiNuke Status').setColor(cfg.enabled ? 0x57F287 : 0xED4245)
        .addFields(
          { name: 'Status', value: cfg.enabled ? '✅ Active' : '❌ Disabled', inline: true },
          { name: 'Punishment', value: cfg.punishment || 'ban', inline: true },
          { name: 'Threshold', value: `${cfg.threshold || 3} actions`, inline: true },
          { name: 'Anti-Ban', value: cfg.anti_ban ? '✅' : '❌', inline: true },
          { name: 'Anti-Kick', value: cfg.anti_kick ? '✅' : '❌', inline: true },
          { name: 'Anti-Channel Del', value: cfg.anti_channel_delete ? '✅' : '❌', inline: true },
          { name: 'Anti-Role Del', value: cfg.anti_role_delete ? '✅' : '❌', inline: true },
          { name: 'Anti-Webhook', value: cfg.anti_webhook ? '✅' : '❌', inline: true },
          { name: 'Anti-Bot', value: cfg.anti_bot ? '✅' : '❌', inline: true },
          { name: 'Whitelisted Users', value: wl.length ? wl.map(u => `<@${u.user_id}>`).join(', ') : 'None', inline: false }
        ).setTimestamp();
      return interaction.reply({ embeds: [e] });
    }
    if (sub === 'set') {
      const module = interaction.options.getString('module');
      const enabled = interaction.options.getBoolean('enabled');
      db.prepare(`INSERT INTO antinuke_config (guild_id, ${module}) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET ${module} = ?`).run(gid, enabled ? 1 : 0, enabled ? 1 : 0);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ AntiNuke Updated').setColor(0x57F287).setDescription(`**${module.replace(/_/g, ' ')}** is now **${enabled ? 'enabled' : 'disabled'}**`).setTimestamp()] });
    }
    if (sub === 'punishment') {
      const type = interaction.options.getString('type');
      db.prepare('INSERT INTO antinuke_config (guild_id, punishment) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET punishment = ?').run(gid, type, type);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Punishment Set').setColor(0x57F287).setDescription(`Nukers will be **${type}ned/stripped**`).setTimestamp()] });
    }
    if (sub === 'threshold') {
      const count = interaction.options.getInteger('count');
      db.prepare('INSERT INTO antinuke_config (guild_id, threshold) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET threshold = ?').run(gid, count, count);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Threshold Set').setColor(0x57F287).setDescription(`Punishment triggers after **${count}** suspicious actions`).setTimestamp()] });
    }
    if (sub === 'whitelist') {
      const action = interaction.options.getString('action');
      if (action === 'list') {
        const wl = db.prepare('SELECT user_id FROM antinuke_whitelist WHERE guild_id = ?').all(gid);
        return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ AntiNuke Whitelist').setColor(0x5865F2).setDescription(wl.length ? wl.map(u => `<@${u.user_id}>`).join('\n') : 'No users whitelisted').setTimestamp()] });
      }
      const user = interaction.options.getUser('user');
      if (!user) return interaction.reply({ content: '❌ Please specify a user.', ephemeral: true });
      if (action === 'add') {
        try { db.prepare('INSERT INTO antinuke_whitelist (guild_id, user_id) VALUES (?, ?)').run(gid, user.id); }
        catch { return interaction.reply({ content: '❌ Already whitelisted.', ephemeral: true }); }
        return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Whitelisted').setColor(0x57F287).setDescription(`${user} is now whitelisted from AntiNuke`).setTimestamp()] });
      }
      if (action === 'remove') {
        db.prepare('DELETE FROM antinuke_whitelist WHERE guild_id = ? AND user_id = ?').run(gid, user.id);
        return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Removed').setColor(0x57F287).setDescription(`${user} removed from AntiNuke whitelist`).setTimestamp()] });
      }
    }
    if (sub === 'log') {
      const ch = interaction.options.getChannel('channel');
      db.prepare('INSERT INTO antinuke_config (guild_id, log_channel) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET log_channel = ?').run(gid, ch.id, ch.id);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Log Channel Set').setColor(0x57F287).setDescription(`AntiNuke logs → ${ch}`).setTimestamp()] });
    }
  },
};
