const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('trivia').setDescription('Answer a trivia question')
    .addStringOption(o => o.setName('category').setDescription('Category').addChoices(
      { name: 'General', value: '9' }, { name: 'Science', value: '17' }, { name: 'History', value: '23' },
      { name: 'Geography', value: '22' }, { name: 'Video Games', value: '15' }, { name: 'Sports', value: '21' }
    )),
  cooldown: 5,
  async execute(client, interaction) {
    const cat = interaction.options.getString('category') || '9';
    await interaction.deferReply();
    try {
      const res = await fetch(`https://opentdb.com/api.php?amount=1&category=${cat}&type=multiple`);
      const data = await res.json();
      if (!data.results?.length) return interaction.editReply({ content: '❌ Could not fetch a question.' });
      const q = data.results[0];
      const correct = q.correct_answer;
      const answers = [...q.incorrect_answers, correct].sort(() => Math.random() - 0.5);
      const decode = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#039;/g, "'");
      const labels = ['A', 'B', 'C', 'D'];
      const buttons = answers.map((a, i) => new ButtonBuilder().setCustomId(`trivia_${i}`).setLabel(`${labels[i]}: ${decode(a).slice(0, 70)}`).setStyle(ButtonStyle.Primary));
      const row = new ActionRowBuilder().addComponents(buttons);
      const e = new EmbedBuilder().setTitle('🎯 Trivia').setDescription(`**${decode(q.question)}**`).addFields({ name: 'Category', value: decode(q.category), inline: true }, { name: 'Difficulty', value: q.difficulty, inline: true }).setColor(0x5865F2).setFooter({ text: '15 seconds to answer!' }).setTimestamp();
      const msg = await interaction.editReply({ embeds: [e], components: [row] });
      const filter = i => i.user.id === interaction.user.id;
      try {
        const sel = await msg.awaitMessageComponent({ filter, time: 15_000 });
        const chosen = answers[parseInt(sel.customId.split('_')[1])];
        const won = chosen === correct;
        await sel.update({ embeds: [e.setColor(won ? 0x57F287 : 0xED4245).setDescription(`**${decode(q.question)}**\n\n${won ? '✅ Correct!' : `❌ Wrong! Answer: **${decode(correct)}**`}`)], components: [] });
        if (won) client.db.prepare('INSERT INTO economy (user_id, guild_id, wallet) VALUES (?, ?, 50) ON CONFLICT DO UPDATE SET wallet = wallet + 50').run(interaction.user.id, interaction.guild?.id || 'global');
      } catch {
        await interaction.editReply({ embeds: [e.setColor(0xED4245).setDescription(`**${decode(q.question)}**\n\n⏰ Time up! Answer: **${decode(correct)}**`)], components: [] });
      }
    } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
  },
};
