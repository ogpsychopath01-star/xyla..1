const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('nuke').setDescription('Clone a channel (delete & recreate)')
    .addChannelOption(o => o.setName('channel').setDescription('Channel to nuke (default: current)'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
  userPerms: ['ManageChannels'], botPerms: ['ManageChannels'], guildOnly: true,
  async execute(client, interaction) {
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    await interaction.reply({ content: '💣 Nuking channel...', ephemeral: true });
    const newCh = await channel.clone({ reason: `Nuke by ${interaction.user.tag}` });
    await newCh.setPosition(channel.position);
    await channel.delete();
    client.db.prepare('INSERT INTO mod_logs (guild_id, action, target_id, moderator_id, reason) VALUES (?, ?, ?, ?, ?)').run(interaction.guild.id, 'nuke', channel.id, interaction.user.id, 'Channel nuked');
    await newCh.send({ embeds: [new EmbedBuilder().setTitle('💥 Channel Nuked').setDescription(`This channel was nuked by ${interaction.user}.`).setColor(0xED4245).setTimestamp()] });
  },
};
