const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('tag').setDescription('Manage and use custom tags (quick responses)')
    .addSubcommand(s => s.setName('get').setDescription('Show a tag').addStringOption(o => o.setName('name').setDescription('Tag name').setRequired(true)))
    .addSubcommand(s => s.setName('create').setDescription('Create a tag').addStringOption(o => o.setName('name').setDescription('Tag name').setRequired(true).setMaxLength(30)).addStringOption(o => o.setName('content').setDescription('Tag content').setRequired(true).setMaxLength(2000)))
    .addSubcommand(s => s.setName('edit').setDescription('Edit a tag').addStringOption(o => o.setName('name').setDescription('Tag name').setRequired(true)).addStringOption(o => o.setName('content').setDescription('New content').setRequired(true)))
    .addSubcommand(s => s.setName('delete').setDescription('Delete a tag').addStringOption(o => o.setName('name').setDescription('Tag name').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('List all tags')).addSubcommand(s => s.setName('info').setDescription('Tag info').addStringOption(o => o.setName('name').setDescription('Tag name').setRequired(true)))
    .addSubcommand(s => s.setName('raw').setDescription('Show raw tag content').addStringOption(o => o.setName('name').setDescription('Tag name').setRequired(true))),
  guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild.id;
    if (sub === 'get') {
      const name = interaction.options.getString('name').toLowerCase();
      const tag = client.db.prepare('SELECT * FROM tags WHERE guild_id = ? AND name = ?').get(gid, name);
      if (!tag) return interaction.reply({ content: `❌ Tag \`${name}\` not found.`, ephemeral: true });
      client.db.prepare('UPDATE tags SET uses = uses + 1 WHERE id = ?').run(tag.id);
      await interaction.reply({ content: tag.content });
    }
    if (sub === 'create') {
      const name = interaction.options.getString('name').toLowerCase();
      const content = interaction.options.getString('content');
      try { client.db.prepare('INSERT INTO tags (guild_id, name, content, author_id) VALUES (?, ?, ?, ?)').run(gid, name, content, interaction.user.id); }
      catch { return interaction.reply({ content: `❌ Tag \`${name}\` already exists!`, ephemeral: true }); }
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Tag Created').setColor(0x57F287).setDescription(`Tag \`${name}\` created!`).setTimestamp()] });
    }
    if (sub === 'edit') {
      const name = interaction.options.getString('name').toLowerCase();
      const content = interaction.options.getString('content');
      const tag = client.db.prepare('SELECT * FROM tags WHERE guild_id = ? AND name = ?').get(gid, name);
      if (!tag) return interaction.reply({ content: `❌ Tag not found.`, ephemeral: true });
      if (tag.author_id !== interaction.user.id && !interaction.member.permissions.has(PermissionFlagsBits.ManageMessages)) return interaction.reply({ content: '❌ Not your tag!', ephemeral: true });
      client.db.prepare('UPDATE tags SET content = ?, updated_at = ? WHERE id = ?').run(content, Date.now(), tag.id);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Tag Updated').setColor(0x57F287).setDescription(`Tag \`${name}\` updated!`).setTimestamp()] });
    }
    if (sub === 'delete') {
      const name = interaction.options.getString('name').toLowerCase();
      const tag = client.db.prepare('SELECT * FROM tags WHERE guild_id = ? AND name = ?').get(gid, name);
      if (!tag) return interaction.reply({ content: `❌ Tag not found.`, ephemeral: true });
      if (tag.author_id !== interaction.user.id && !interaction.member.permissions.has(PermissionFlagsBits.ManageMessages)) return interaction.reply({ content: '❌ Not your tag!', ephemeral: true });
      client.db.prepare('DELETE FROM tags WHERE id = ?').run(tag.id);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Tag Deleted').setColor(0xED4245).setDescription(`Tag \`${name}\` deleted.`).setTimestamp()] });
    }
    if (sub === 'list') {
      const tags = client.db.prepare('SELECT name, uses FROM tags WHERE guild_id = ? ORDER BY uses DESC LIMIT 30').all(gid);
      if (!tags.length) return interaction.reply({ content: '❌ No tags in this server.', ephemeral: true });
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🏷️ Server Tags (${tags.length})`).setDescription(tags.map(t => `\`${t.name}\` — ${t.uses} uses`).join('\n')).setColor(0x5865F2).setTimestamp()] });
    }
    if (sub === 'info') {
      const name = interaction.options.getString('name').toLowerCase();
      const tag = client.db.prepare('SELECT * FROM tags WHERE guild_id = ? AND name = ?').get(gid, name);
      if (!tag) return interaction.reply({ content: `❌ Tag not found.`, ephemeral: true });
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🏷️ Tag: ${name}`).addFields({ name: 'Author', value: `<@${tag.author_id}>`, inline: true }, { name: 'Uses', value: `${tag.uses}`, inline: true }, { name: 'Created', value: `<t:${Math.floor(tag.created_at / 1000)}:R>`, inline: true }).setColor(0x5865F2).setTimestamp()] });
    }
    if (sub === 'raw') {
      const name = interaction.options.getString('name').toLowerCase();
      const tag = client.db.prepare('SELECT content FROM tags WHERE guild_id = ? AND name = ?').get(gid, name);
      if (!tag) return interaction.reply({ content: `❌ Tag not found.`, ephemeral: true });
      await interaction.reply({ content: `\`\`\`\n${tag.content}\n\`\`\``, ephemeral: true });
    }
  },
};
