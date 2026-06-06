const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('reactionrole').setDescription('Setup reaction roles')
    .addSubcommand(s => s.setName('create').setDescription('Create a reaction role panel')
      .addStringOption(o => o.setName('title').setDescription('Panel title').setRequired(true))
      .addStringOption(o => o.setName('description').setDescription('Panel description')))
    .addSubcommand(s => s.setName('add').setDescription('Add a role button to a panel')
      .addStringOption(o => o.setName('message_id').setDescription('Panel message ID').setRequired(true))
      .addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true))
      .addStringOption(o => o.setName('emoji').setDescription('Button emoji').setRequired(true))
      .addStringOption(o => o.setName('label').setDescription('Button label')))
    .addSubcommand(s => s.setName('remove').setDescription('Remove a panel').addStringOption(o => o.setName('message_id').setDescription('Message ID').setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),
  userPerms: ['ManageRoles'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild.id;
    if (sub === 'create') {
      const title = interaction.options.getString('title');
      const desc = interaction.options.getString('description') || 'Click a button below to get a role!';
      const e = new EmbedBuilder().setTitle(`🎭 ${title}`).setDescription(desc).setColor(0x5865F2).setTimestamp();
      const msg = await interaction.channel.send({ embeds: [e] });
      client.db.prepare('INSERT INTO reaction_role_panels (guild_id, message_id, channel_id, title) VALUES (?, ?, ?, ?)').run(gid, msg.id, interaction.channel.id, title);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Panel Created').setColor(0x57F287).setDescription(`Panel created! Use \`/reactionrole add message_id:${msg.id}\` to add roles.`).setTimestamp()] });
    }
    if (sub === 'add') {
      const msgId = interaction.options.getString('message_id');
      const role = interaction.options.getRole('role');
      const emoji = interaction.options.getString('emoji');
      const label = interaction.options.getString('label') || role.name;
      const panel = client.db.prepare('SELECT * FROM reaction_role_panels WHERE message_id = ? AND guild_id = ?').get(msgId, gid);
      if (!panel) return interaction.reply({ content: '❌ Panel not found.', ephemeral: true });
      client.db.prepare('INSERT INTO reaction_roles (panel_id, role_id, emoji, label) VALUES (?, ?, ?, ?)').run(panel.id, role.id, emoji, label);
      const ch = interaction.guild.channels.cache.get(panel.channel_id);
      const msg = ch ? await ch.messages.fetch(msgId).catch(() => null) : null;
      if (msg) {
        const allRoles = client.db.prepare('SELECT * FROM reaction_roles WHERE panel_id = ?').all(panel.id);
        const rows = [];
        for (let i = 0; i < allRoles.length; i += 5) {
          const row = new ActionRowBuilder();
          allRoles.slice(i, i + 5).forEach(r => row.addComponents(new ButtonBuilder().setCustomId(`rr_${r.role_id}`).setLabel(r.label).setEmoji(r.emoji).setStyle(ButtonStyle.Secondary)));
          rows.push(row);
        }
        await msg.edit({ components: rows.slice(0, 5) });
      }
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Role Added').setColor(0x57F287).setDescription(`${role} added to panel with ${emoji}`).setTimestamp()] });
    }
    if (sub === 'remove') {
      const msgId = interaction.options.getString('message_id');
      client.db.prepare('DELETE FROM reaction_role_panels WHERE message_id = ? AND guild_id = ?').run(msgId, gid);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Panel Removed').setColor(0xED4245).setTimestamp()] });
    }
  },
};
