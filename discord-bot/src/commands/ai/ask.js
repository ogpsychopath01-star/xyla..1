const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getAI, buildMessages } = require('../../utils/ai');
module.exports = {
  data: new SlashCommandBuilder().setName('ask').setDescription('Ask the AI a question')
    .addStringOption(o => o.setName('question').setDescription('Your question').setRequired(true))
    .addBooleanOption(o => o.setName('ephemeral').setDescription('Only you see the response')),
  cooldown: 5,
  async execute(client, interaction) {
    const question = interaction.options.getString('question');
    const ephemeral = interaction.options.getBoolean('ephemeral') ?? false;
    await interaction.deferReply({ ephemeral });
    try {
      const ai = getAI(client);
      const cfg = client.db.prepare('SELECT * FROM ai_config WHERE guild_id = ?').get(interaction.guild?.id);
      const systemPrompt = cfg?.system_prompt || 'You are Xyla, a helpful and friendly Discord bot assistant.';
      const messages = buildMessages(client, interaction.user.id, systemPrompt, question);
      const answer = await ai.chat(messages);
      client.aiHistory = client.aiHistory || new Map();
      const hist = client.aiHistory.get(interaction.user.id) || [];
      hist.push({ role: 'user', content: question }, { role: 'assistant', content: answer });
      if (hist.length > 20) hist.splice(0, 2);
      client.aiHistory.set(interaction.user.id, hist);
      const e = new EmbedBuilder().setAuthor({ name: `🤖 Xyla AI`, iconURL: client.user.displayAvatarURL() })
        .setDescription(`**Question:** ${question}\n\n**Answer:** ${answer.slice(0, 4000)}`)
        .setColor(0x5865F2).setFooter({ text: `Asked by ${interaction.user.tag}` }).setTimestamp();
      await interaction.editReply({ embeds: [e] });
    } catch (err) {
      await interaction.editReply({ content: `❌ AI Error: ${err.message}` });
    }
  },
};
