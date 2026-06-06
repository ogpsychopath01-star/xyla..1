const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionsBitField } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('ticket').setDescription('Manage the ticket system')
    .addSubcommand(s => s.setName('setup').setDescription('Setup ticket panel').addChannelOption(o => o.setName('channel').setDescription('Channel for panel').setRequired(true)).addStringOption(o => o.setName('category').setDescription('Category name for tickets')).addRoleOption(o => o.setName('support').setDescription('Support staff role')))
    .addSubcommand(s => s.setName('close').setDescription('Close current ticket').addStringOption(o => o.setName('reason').setDescription('Reason for closing')))
    .addSubcommand(s => s.setName('add').setDescription('Add user to ticket').addUserOption(o => o.setName('user').setDescription('User').setRequired(true)))
    .addSubcommand(s => s.setName('remove').setDescription('Remove user from ticket').addUserOption(o => o.setName('user').setDescription('User').setRequired(true)))
    .addSubcommand(s => s.setName('claim').setDescription('Claim the current ticket'))
    .addSubcommand(s => s.setName('rename').setDescription('Rename the ticket channel').addStringOption(o => o.setName('name').setDescription('New name').setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
  userPerms: ['ManageChannels'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild.id;
    if (sub === 'setup') {
      const ch = interaction.options.getChannel('channel');
      const catName = interaction.options.getString('category') || 'Tickets';
      const support = interaction.options.getRole('support');
      client.db.prepare('INSERT INTO ticket_config (guild_id, channel_id, support_role) VALUES (?, ?, ?) ON CONFLICT(guild_id) DO UPDATE SET channel_id = ?, support_role = ?').run(gid, ch.id, support?.id || null, ch.id, support?.id || null);
      const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('ticket_create').setLabel('🎫 Open Ticket').setStyle(ButtonStyle.Primary));
      const e = new EmbedBuilder().setTitle('🎫 Support Tickets').setDescription('Click the button below to open a support ticket.\n\nOur team will assist you as soon as possible!').setColor(0x5865F2).setFooter({ text: interaction.guild.name }).setTimestamp();
      await ch.send({ embeds: [e], components: [row] });
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Ticket Panel Created').setColor(0x57F287).setDescription(`Panel sent to ${ch}`).setTimestamp()] });
    }
    if (sub === 'close') {
      const reason = interaction.options.getString('reason') || 'No reason provided';
      const ticket = client.db.prepare('SELECT * FROM tickets WHERE channel_id = ? AND guild_id = ?').get(interaction.channel.id, gid);
      if (!ticket) return interaction.reply({ content: '❌ This is not a ticket channel.', ephemeral: true });
      const e = new EmbedBuilder().setTitle('🎫 Ticket Closing').setColor(0xED4245).setDescription(`Ticket will be closed in 5 seconds.\n**Reason:** ${reason}`).setTimestamp();
      await interaction.reply({ embeds: [e] });
      client.db.prepare('UPDATE tickets SET status = ? WHERE channel_id = ?').run('closed', interaction.channel.id);
      setTimeout(async () => { await interaction.channel.delete().catch(() => {}); }, 5000);
    }
    if (sub === 'add') {
      const user = interaction.options.getMember('user');
      await interaction.channel.permissionOverwrites.edit(user, { ViewChannel: true, SendMessages: true });
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ User Added').setColor(0x57F287).setDescription(`${user} has been added to the ticket.`).setTimestamp()] });
    }
    if (sub === 'remove') {
      const user = interaction.options.getMember('user');
      await interaction.channel.permissionOverwrites.edit(user, { ViewChannel: false });
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ User Removed').setColor(0xED4245).setDescription(`${user} has been removed from the ticket.`).setTimestamp()] });
    }
    if (sub === 'claim') {
      await interaction.channel.setTopic(`Claimed by: ${interaction.user.tag}`);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Ticket Claimed').setColor(0x57F287).setDescription(`${interaction.user} has claimed this ticket.`).setTimestamp()] });
    }
    if (sub === 'rename') {
      const name = interaction.options.getString('name').toLowerCase().replace(/[^a-z0-9-]/g, '-');
      await interaction.channel.setName(name);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Renamed').setColor(0x57F287).setDescription(`Ticket renamed to **${name}**`).setTimestamp()] });
    }
  },
};
