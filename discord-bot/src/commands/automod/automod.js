const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('automod').setDescription('Manage AutoMod settings')
    .addSubcommand(s => s.setName('enable').setDescription('Enable AutoMod'))
    .addSubcommand(s => s.setName('disable').setDescription('Disable AutoMod'))
    .addSubcommand(s => s.setName('status').setDescription('View AutoMod config'))
    .addSubcommand(s => s.setName('set').setDescription('Configure a module')
      .addStringOption(o => o.setName('module').setDescription('Module').setRequired(true).addChoices(
        { name: 'Anti-Link', value: 'anti_link' }, { name: 'Anti-Invite', value: 'anti_invite' },
        { name: 'Anti-Spam', value: 'anti_spam' }, { name: 'Anti-Caps', value: 'anti_caps' },
        { name: 'Anti-Mention', value: 'anti_mention' }, { name: 'Anti-Emoji', value: 'anti_emoji' }
      ))
      .addBooleanOption(o => o.setName('enabled').setDescription('Enable or disable').setRequired(true)))
    .addSubcommand(s => s.setName('action').setDescription('Set punishment action')
      .addStringOption(o => o.setName('action').setDescription('Action').setRequired(true).addChoices(
        { name: 'warn', value: 'warn' }, { name: 'delete', value: 'delete' },
        { name: 'mute', value: 'mute' }, { name: 'kick', value: 'kick' }, { name: 'ban', value: 'ban' }
      )))
    .addSubcommand(s => s.setName('log').setDescription('Set log channel').addChannelOption(o => o.setName('channel').setDescription('Channel').setRequired(true)))
    .addSubcommand(s => s.setName('addword').setDescription('Add a banned word').addStringOption(o => o.setName('word').setDescription('Word to ban').setRequired(true)))
    .addSubcommand(s => s.setName('removeword').setDescription('Remove a banned word').addStringOption(o => o.setName('word').setDescription('Word to remove').setRequired(true)))
    .addSubcommand(s => s.setName('words').setDescription('List all banned words'))
    .addSubcommand(s => s.setName('whitelist').setDescription('Whitelist a channel/role from automod')
      .addStringOption(o => o.setName('type').setDescription('Type').setRequired(true).addChoices({ name: 'channel', value: 'channel' }, { name: 'role', value: 'role' }))
      .addStringOption(o => o.setName('id').setDescription('Channel/Role ID').setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  userPerms: ['ManageGuild'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const db = client.db;
    const gid = interaction.guild.id;

    if (sub === 'enable') {
      db.prepare('INSERT OR REPLACE INTO automod_config (guild_id, enabled) VALUES (?, 1) ON CONFLICT(guild_id) DO UPDATE SET enabled = 1').run(gid);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ AutoMod Enabled').setColor(0x57F287).setDescription('AutoMod is now active. Use `/automod set` to configure modules.').setTimestamp()] });
    }
    if (sub === 'disable') {
      db.prepare('UPDATE automod_config SET enabled = 0 WHERE guild_id = ?').run(gid);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('❌ AutoMod Disabled').setColor(0xED4245).setTimestamp()] });
    }
    if (sub === 'status') {
      const cfg = db.prepare('SELECT * FROM automod_config WHERE guild_id = ?').get(gid);
      const words = db.prepare('SELECT COUNT(*) as c FROM automod_words WHERE guild_id = ?').get(gid).c;
      if (!cfg) return interaction.reply({ content: '❌ AutoMod is not configured. Use `/automod enable`.', ephemeral: true });
      const e = new EmbedBuilder().setTitle('🛡️ AutoMod Status').setColor(cfg.enabled ? 0x57F287 : 0xED4245)
        .addFields(
          { name: 'Status', value: cfg.enabled ? '✅ Enabled' : '❌ Disabled', inline: true },
          { name: 'Action', value: cfg.action || 'warn', inline: true },
          { name: 'Anti-Link', value: cfg.anti_link ? '✅' : '❌', inline: true },
          { name: 'Anti-Invite', value: cfg.anti_invite ? '✅' : '❌', inline: true },
          { name: 'Anti-Spam', value: cfg.anti_spam ? '✅' : '❌', inline: true },
          { name: 'Anti-Caps', value: cfg.anti_caps ? '✅' : '❌', inline: true },
          { name: 'Anti-Mention', value: cfg.anti_mention ? '✅' : '❌', inline: true },
          { name: 'Anti-Emoji', value: cfg.anti_emoji ? '✅' : '❌', inline: true },
          { name: 'Banned Words', value: `${words}`, inline: true },
          { name: 'Log Channel', value: cfg.log_channel ? `<#${cfg.log_channel}>` : 'Not set', inline: true }
        ).setTimestamp();
      return interaction.reply({ embeds: [e] });
    }
    if (sub === 'set') {
      const module = interaction.options.getString('module');
      const enabled = interaction.options.getBoolean('enabled');
      db.prepare(`INSERT INTO automod_config (guild_id, ${module}) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET ${module} = ?`).run(gid, enabled ? 1 : 0, enabled ? 1 : 0);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle(`✅ AutoMod Updated`).setColor(0x57F287).setDescription(`**${module.replace(/_/g, ' ')}** is now **${enabled ? 'enabled' : 'disabled'}**`).setTimestamp()] });
    }
    if (sub === 'action') {
      const action = interaction.options.getString('action');
      db.prepare('INSERT INTO automod_config (guild_id, action) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET action = ?').run(gid, action, action);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ AutoMod Action Set').setColor(0x57F287).setDescription(`Punishment action set to **${action}**`).setTimestamp()] });
    }
    if (sub === 'log') {
      const ch = interaction.options.getChannel('channel');
      db.prepare('INSERT INTO automod_config (guild_id, log_channel) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET log_channel = ?').run(gid, ch.id, ch.id);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ AutoMod Log Set').setColor(0x57F287).setDescription(`AutoMod logs will be sent to ${ch}`).setTimestamp()] });
    }
    if (sub === 'addword') {
      const word = interaction.options.getString('word').toLowerCase();
      try {
        db.prepare('INSERT INTO automod_words (guild_id, word) VALUES (?, ?)').run(gid, word);
        return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Word Added').setColor(0x57F287).setDescription(`Added **${word}** to the banned words list`).setTimestamp()] });
      } catch { return interaction.reply({ content: '❌ That word is already banned.', ephemeral: true }); }
    }
    if (sub === 'removeword') {
      const word = interaction.options.getString('word').toLowerCase();
      db.prepare('DELETE FROM automod_words WHERE guild_id = ? AND word = ?').run(gid, word);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Word Removed').setColor(0x57F287).setDescription(`Removed **${word}** from the banned words list`).setTimestamp()] });
    }
    if (sub === 'words') {
      const words = db.prepare('SELECT word FROM automod_words WHERE guild_id = ?').all(gid);
      if (!words.length) return interaction.reply({ content: '❌ No banned words set.', ephemeral: true });
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('🚫 Banned Words').setColor(0xED4245).setDescription(words.map(w => `\`${w.word}\``).join(', ')).setFooter({ text: `${words.length} words` }).setTimestamp()] });
    }
    if (sub === 'whitelist') {
      const type = interaction.options.getString('type');
      const id = interaction.options.getString('id');
      try {
        db.prepare('INSERT INTO automod_whitelist (guild_id, type, target_id) VALUES (?, ?, ?)').run(gid, type, id);
        return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Whitelisted').setColor(0x57F287).setDescription(`Added <#${id}> (${type}) to AutoMod whitelist`).setTimestamp()] });
      } catch { return interaction.reply({ content: '❌ Already whitelisted.', ephemeral: true }); }
    }
  },
};
