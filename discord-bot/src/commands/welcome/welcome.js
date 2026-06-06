const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('welcome').setDescription('Configure the welcome system')
    .addSubcommand(s => s.setName('set').setDescription('Set welcome channel & message').addChannelOption(o => o.setName('channel').setDescription('Welcome channel').setRequired(true)).addStringOption(o => o.setName('message').setDescription('Message — use {user}, {server}, {membercount}')))
    .addSubcommand(s => s.setName('disable').setDescription('Disable welcome messages'))
    .addSubcommand(s => s.setName('status').setDescription('View welcome config'))
    .addSubcommand(s => s.setName('test').setDescription('Preview welcome message'))
    .addSubcommand(s => s.setName('autorole').setDescription('Set auto role on join').addRoleOption(o => o.setName('role').setDescription('Role to add').setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  userPerms: ['ManageGuild'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild.id;
    if (sub === 'set') {
      const ch = interaction.options.getChannel('channel');
      const msg = interaction.options.getString('message') || 'Welcome {user} to **{server}**! 🎉 You are member **#{membercount}**!';
      client.db.prepare('INSERT INTO welcome_config (guild_id, channel_id, message, enabled) VALUES (?, ?, ?, 1) ON CONFLICT(guild_id) DO UPDATE SET channel_id = ?, message = ?, enabled = 1').run(gid, ch.id, msg, ch.id, msg);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Welcome Set').setColor(0x57F287).addFields({ name: '📢 Channel', value: `${ch}`, inline: true }, { name: '💬 Message', value: msg }).setTimestamp()] });
    }
    if (sub === 'disable') { client.db.prepare('UPDATE welcome_config SET enabled = 0 WHERE guild_id = ?').run(gid); return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Welcome Disabled').setColor(0xED4245).setTimestamp()] }); }
    if (sub === 'status') {
      const cfg = client.db.prepare('SELECT * FROM welcome_config WHERE guild_id = ?').get(gid);
      if (!cfg) return interaction.reply({ content: '❌ Welcome not configured.', ephemeral: true });
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('👋 Welcome Config').setColor(cfg.enabled ? 0x57F287 : 0xED4245).addFields({ name: 'Status', value: cfg.enabled ? '✅ Active' : '❌ Disabled', inline: true }, { name: 'Channel', value: cfg.channel_id ? `<#${cfg.channel_id}>` : 'None', inline: true }, { name: 'Auto Role', value: cfg.auto_role ? `<@&${cfg.auto_role}>` : 'None', inline: true }, { name: 'Message', value: cfg.message || 'Default' }).setTimestamp()] });
    }
    if (sub === 'test') {
      const cfg = client.db.prepare('SELECT * FROM welcome_config WHERE guild_id = ?').get(gid);
      if (!cfg?.channel_id) return interaction.reply({ content: '❌ Welcome not configured.', ephemeral: true });
      const ch = interaction.guild.channels.cache.get(cfg.channel_id);
      if (!ch) return interaction.reply({ content: '❌ Channel not found.', ephemeral: true });
      const msg = (cfg.message || 'Welcome {user} to **{server}**!').replace('{user}', interaction.user.toString()).replace('{server}', interaction.guild.name).replace('{membercount}', interaction.guild.memberCount);
      await ch.send(msg);
      return interaction.reply({ content: '✅ Sent test welcome message!', ephemeral: true });
    }
    if (sub === 'autorole') {
      const role = interaction.options.getRole('role');
      client.db.prepare('INSERT INTO welcome_config (guild_id, auto_role) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET auto_role = ?').run(gid, role.id, role.id);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Auto Role Set').setColor(0x57F287).setDescription(`${role} will be given to new members on join.`).setTimestamp()] });
    }
  },
};
