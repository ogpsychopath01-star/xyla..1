const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { randomUUID } = require('crypto');
module.exports = {
  data: new SlashCommandBuilder().setName('uuid').setDescription('Generate UUID(s)')
    .addIntegerOption(o => o.setName('count').setDescription('Number of UUIDs (1-10)').setMinValue(1).setMaxValue(10)),
  async execute(client, interaction) {
    const count = interaction.options.getInteger('count') || 1;
    const uuids = Array.from({ length: count }, () => randomUUID());
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🔑 UUID Generator').setDescription(uuids.map((u, i) => `**${i + 1}.** \`${u}\``).join('\n')).setColor(0x5865F2).setFooter({ text: 'Version 4 UUID (random)' }).setTimestamp()] });
  },
};
