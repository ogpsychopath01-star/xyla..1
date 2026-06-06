const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('aimodel').setDescription('Set the AI model for this server')
    .addStringOption(o => o.setName('model').setDescription('Model').setRequired(true).addChoices(
      { name: 'GPT-4o Mini (Fast, Cheap)', value: 'gpt-4o-mini' },
      { name: 'GPT-4o (Smart, Expensive)', value: 'gpt-4o' },
      { name: 'GPT-4 Turbo', value: 'gpt-4-turbo' }
    ))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  userPerms: ['ManageGuild'], guildOnly: true,
  async execute(client, interaction) {
    const model = interaction.options.getString('model');
    client.db.prepare('INSERT INTO ai_config (guild_id, model) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET model = ?').run(interaction.guild.id, model, model);
    client._aiCfg = { model };
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ AI Model Set').setColor(0x5865F2).setDescription(`AI model set to **${model}**`).setTimestamp()] });
  },
};
