const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('bypass').setDescription('Grant or remove bypass permissions')
    .addSubcommand(s => s.setName('add').setDescription('Add bypass for a user/role')
      .addStringOption(o => o.setName('type').setDescription('Target type').setRequired(true).addChoices({ name: 'User', value: 'user' }, { name: 'Role', value: 'role' }))
      .addStringOption(o => o.setName('id').setDescription('User/Role ID').setRequired(true))
      .addStringOption(o => o.setName('module').setDescription('Module to bypass').setRequired(true).addChoices({ name: 'AutoMod', value: 'automod' }, { name: 'AntiRaid', value: 'antiraid' }, { name: 'Slowmode', value: 'slowmode' }, { name: 'All', value: 'all' })))
    .addSubcommand(s => s.setName('remove').setDescription('Remove bypass')
      .addStringOption(o => o.setName('type').setDescription('Target type').setRequired(true).addChoices({ name: 'User', value: 'user' }, { name: 'Role', value: 'role' }))
      .addStringOption(o => o.setName('id').setDescription('User/Role ID').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('List all bypasses'))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  userPerms: ['Administrator'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild.id;
    if (sub === 'add') {
      const type = interaction.options.getString('type');
      const id = interaction.options.getString('id');
      const module_ = interaction.options.getString('module');
      try { client.db.prepare('INSERT INTO bypass (guild_id, type, target_id, module) VALUES (?, ?, ?, ?)').run(gid, type, id, module_); }
      catch { return interaction.reply({ content: '❌ Already bypassed.', ephemeral: true }); }
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Bypass Added').setColor(0x57F287).setDescription(`${type === 'user' ? `<@${id}>` : `<@&${id}>`} can now bypass **${module_}**`).setTimestamp()] });
    }
    if (sub === 'remove') {
      const type = interaction.options.getString('type');
      const id = interaction.options.getString('id');
      client.db.prepare('DELETE FROM bypass WHERE guild_id = ? AND type = ? AND target_id = ?').run(gid, type, id);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Bypass Removed').setColor(0xED4245).setTimestamp()] });
    }
    if (sub === 'list') {
      const bypasses = client.db.prepare('SELECT * FROM bypass WHERE guild_id = ?').all(gid);
      if (!bypasses.length) return interaction.reply({ content: '❌ No bypasses set.', ephemeral: true });
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('🔓 Bypasses').setDescription(bypasses.map(b => `${b.type === 'user' ? `<@${b.target_id}>` : `<@&${b.target_id}>`} — **${b.module}**`).join('\n')).setColor(0x5865F2).setTimestamp()] });
    }
  },
};
