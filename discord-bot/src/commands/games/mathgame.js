const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('mathgame').setDescription('Solve math problems for coins')
    .addStringOption(o => o.setName('difficulty').setDescription('Difficulty').addChoices({ name: '🟢 Easy (+50 coins)', value: 'easy' }, { name: '🟡 Medium (+150 coins)', value: 'medium' }, { name: '🔴 Hard (+400 coins)', value: 'hard' })),
  cooldown: 10,
  async execute(client, interaction) {
    const diff = interaction.options.getString('difficulty') || 'easy';
    let a, b, op, answer, reward;
    const ops = ['+', '-', '*'];
    if (diff === 'easy') { a = Math.floor(Math.random() * 20) + 1; b = Math.floor(Math.random() * 20) + 1; op = ops[Math.floor(Math.random() * 2)]; reward = 50; }
    else if (diff === 'medium') { a = Math.floor(Math.random() * 50) + 10; b = Math.floor(Math.random() * 50) + 10; op = ops[Math.floor(Math.random() * 3)]; reward = 150; }
    else { a = Math.floor(Math.random() * 100) + 50; b = Math.floor(Math.random() * 100) + 50; op = ops[Math.floor(Math.random() * 3)]; reward = 400; }
    answer = op === '+' ? a + b : op === '-' ? a - b : a * b;
    const e = new EmbedBuilder().setTitle('🧮 Math Challenge').setDescription(`**${a} ${op} ${b} = ?**\n\nYou have **30 seconds** to answer!\nCorrect: +**${reward}** coins`).setColor(diff === 'easy' ? 0x57F287 : diff === 'medium' ? 0xFEE75C : 0xED4245).setTimestamp();
    await interaction.reply({ embeds: [e] });
    const coll = interaction.channel.createMessageCollector({ filter: m => m.author.id === interaction.user.id, time: 30_000, max: 3 });
    coll.on('collect', async m => {
      const guess = parseInt(m.content.trim());
      m.delete().catch(() => {});
      if (isNaN(guess)) return;
      if (guess === answer) {
        coll.stop('won');
        client.db.prepare('UPDATE economy SET wallet = wallet + ? WHERE user_id = ? AND guild_id = ?').run(reward, interaction.user.id, interaction.guild?.id || 'global');
        return interaction.editReply({ embeds: [e.setTitle('✅ Correct!').setColor(0x57F287).setDescription(`**${a} ${op} ${b} = ${answer}** ✅\n\n🎉 You earned **${reward} coins**!`)] });
      }
      await interaction.channel.send({ content: `❌ Wrong! Try again.`, allowedMentions: { parse: [] } });
    });
    coll.on('end', (_, r) => { if (r !== 'won') interaction.editReply({ embeds: [e.setTitle('⏰ Time Up!').setColor(0xED4245).setDescription(`The answer was **${answer}**`)] }).catch(() => {}); });
  },
};
