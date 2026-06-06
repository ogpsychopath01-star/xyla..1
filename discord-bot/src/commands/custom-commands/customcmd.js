const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('customcmd').setDescription('Manage custom commands (text triggers → responses)')
    .addSubcommand(s => s.setName('add').setDescription('Add custom command')
      .addStringOption(o => o.setName('trigger').setDescription('Trigger phrase').setRequired(true).setMaxLength(30))
      .addStringOption(o => o.setName('response').setDescription('Bot response').setRequired(true).setMaxLength(2000))
      .addBooleanOption(o => o.setName('exact').setDescription('Exact match only (vs contains)')))
    .addSubcommand(s => s.setName('delete').setDescription('Delete custom command').addStringOption(o => o.setName('trigger').setDescription('Trigger').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('List all custom commands'))
    .addSubcommand(s => s.setName('edit').setDescription('Edit response').addStringOption(o => o.setName('trigger').setDescription('Trigger').setRequired(true)).addStringOption(o => o.setName('response').setDescription('New response').setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
  userPerms: ['ManageMessages'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild.id;
    if (sub === 'add') {
      const trigger = interaction.options.getString('trigger').toLowerCase();
      const response = interaction.options.getString('response');
      const exact = interaction.options.getBoolean('exact') ?? false;
      try { client.db.prepare('INSERT INTO custom_commands (guild_id, trigger, response, exact, author_id) VALUES (?, ?, ?, ?, ?)').run(gid, trigger, response, exact ? 1 : 0, interaction.user.id); }
      catch { return interaction.reply({ content: `❌ Trigger \`${trigger}\` already exists!`, ephemeral: true }); }
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Custom Command Added').setColor(0x57F287).addFields({ name: '🗣️ Trigger', value: `\`${trigger}\``, inline: true }, { name: '📝 Mode', value: exact ? 'Exact match' : 'Contains', inline: true }, { name: '💬 Response', value: response.slice(0, 500) }).setTimestamp()] });
    }
    if (sub === 'delete') {
      const trigger = interaction.options.getString('trigger').toLowerCase();
      const result = client.db.prepare('DELETE FROM custom_commands WHERE guild_id = ? AND trigger = ?').run(gid, trigger);
      if (!result.changes) return interaction.reply({ content: `❌ Trigger not found.`, ephemeral: true });
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Deleted').setColor(0xED4245).setDescription(`Deleted trigger \`${trigger}\``).setTimestamp()] });
    }
    if (sub === 'list') {
      const cmds = client.db.prepare('SELECT trigger, response FROM custom_commands WHERE guild_id = ? LIMIT 20').all(gid);
      if (!cmds.length) return interaction.reply({ content: '❌ No custom commands set.', ephemeral: true });
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('🗣️ Custom Commands').setDescription(cmds.map(c => `\`${c.trigger}\` → ${c.response.slice(0, 50)}`).join('\n')).setColor(0x5865F2).setTimestamp()] });
    }
    if (sub === 'edit') {
      const trigger = interaction.options.getString('trigger').toLowerCase();
      const response = interaction.options.getString('response');
      client.db.prepare('UPDATE custom_commands SET response = ? WHERE guild_id = ? AND trigger = ?').run(response, gid, trigger);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Updated').setColor(0x57F287).setDescription(`Updated \`${trigger}\``).setTimestamp()] });
    }
  },
};
