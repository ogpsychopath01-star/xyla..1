const { SlashCommandBuilder, ActivityType, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('setstatus').setDescription('[OWNER] Change the bot\'s status')
    .addStringOption(o => o.setName('type').setDescription('Activity type').setRequired(true).addChoices({ name: 'Playing', value: 'Playing' }, { name: 'Watching', value: 'Watching' }, { name: 'Listening', value: 'Listening' }, { name: 'Competing', value: 'Competing' }, { name: 'Custom', value: 'Custom' }))
    .addStringOption(o => o.setName('text').setDescription('Status text').setRequired(true))
    .addStringOption(o => o.setName('status').setDescription('Online status').addChoices({ name: 'Online', value: 'online' }, { name: 'Idle', value: 'idle' }, { name: 'Do Not Disturb', value: 'dnd' }, { name: 'Invisible', value: 'invisible' })),
  ownerOnly: true,
  async execute(client, interaction) {
    if (interaction.user.id !== process.env.OWNER_ID) return interaction.reply({ content: '❌ Owner only.', ephemeral: true });
    const type = interaction.options.getString('type');
    const text = interaction.options.getString('text');
    const status = interaction.options.getString('status') || 'online';
    const actTypes = { Playing: ActivityType.Playing, Watching: ActivityType.Watching, Listening: ActivityType.Listening, Competing: ActivityType.Competing, Custom: ActivityType.Custom };
    client.user.setPresence({ activities: [{ name: text, type: actTypes[type] }], status });
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Status Updated').setColor(0x57F287).addFields({ name: 'Activity', value: `${type} **${text}**`, inline: true }, { name: 'Status', value: status, inline: true }).setTimestamp()], ephemeral: true });
  },
};
