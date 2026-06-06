const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('ship').setDescription('Ship two users together')
    .addUserOption(o => o.setName('user1').setDescription('First user').setRequired(true))
    .addUserOption(o => o.setName('user2').setDescription('Second user (defaults to you)')),
  async execute(client, interaction) {
    const u1 = interaction.options.getUser('user1');
    const u2 = interaction.options.getUser('user2') || interaction.user;
    const combined = u1.id + u2.id;
    const pct = Math.abs([...combined].reduce((a, c) => (a << 5) - a + c.charCodeAt(0), 0)) % 101;
    const bar = '❤️'.repeat(Math.floor(pct / 10)) + '🖤'.repeat(10 - Math.floor(pct / 10));
    const name = u1.username.slice(0, Math.floor(u1.username.length / 2)) + u2.username.slice(Math.floor(u2.username.length / 2));
    const emojis = ['💔', '💔', '💔', '💛', '💛', '💚', '💚', '💙', '💜', '❤️', '❤️‍🔥'];
    const heart = emojis[Math.floor(pct / 10)];
    const msgs = ['Incompatible...', 'Not great odds.', 'Maybe as friends?', 'Could work!', 'Not bad!', 'Pretty good!', 'Solid match!', 'Great couple!', 'Made for each other!', 'Soulmates!', '**PERFECT MATCH!** 🎊'];
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`${heart} Shipping ${u1.username} & ${u2.username}`).setDescription(`**Ship Name:** ${name}\n\n${bar}\n**${pct}% compatible** — ${msgs[Math.floor(pct / 10)]}`).setColor(pct > 70 ? 0xFF69B4 : pct > 40 ? 0xFEE75C : 0xED4245).setTimestamp()] });
  },
};
