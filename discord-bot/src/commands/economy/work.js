const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOrCreateEco } = require('../../utils/economy');
const { msToTime } = require('../../utils/format');
const jobs = [
  ['👨‍💻 Programmer', 200, 500], ['👨‍🍳 Chef', 150, 400], ['🎨 Artist', 100, 600],
  ['👷 Builder', 200, 450], ['🚗 Driver', 150, 350], ['🧑‍🏫 Teacher', 180, 420],
  ['🎵 Musician', 100, 700], ['📦 Delivery', 150, 380], ['🧑‍⚕️ Doctor', 300, 700],
  ['🕵️ Detective', 200, 550], ['🚀 Astronaut', 500, 1200], ['🎮 Streamer', 50, 1500],
];
module.exports = {
  data: new SlashCommandBuilder().setName('work').setDescription('Work to earn coins'),
  async execute(client, interaction) {
    const eco = getOrCreateEco(client, interaction.user.id, interaction.guild?.id);
    const cd = 3600000; // 1h
    const now = Date.now();
    if (eco.work_last && now - eco.work_last < cd) {
      const remaining = cd - (now - eco.work_last);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('⏰ Already Working').setColor(0xED4245).setDescription(`Rest! Come back in **${msToTime(remaining)}**`).setTimestamp()] });
    }
    const [title, min, max] = jobs[Math.floor(Math.random() * jobs.length)];
    const earned = Math.floor(Math.random() * (max - min + 1)) + min;
    client.db.prepare('UPDATE economy SET wallet = wallet + ?, work_last = ? WHERE user_id = ? AND guild_id = ?').run(earned, now, interaction.user.id, interaction.guild?.id || 'global');
    const msgs = [
      `You worked as a ${title.split(' ').slice(1).join(' ')} and earned`,
      `Hard at work as ${title} — you earned`,
      `Your boss paid you`,
    ];
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`${title} — Work Complete!`).setColor(0xFFD700).setDescription(`${msgs[Math.floor(Math.random() * msgs.length)]} **${earned.toLocaleString()} coins**!`).setFooter({ text: 'Work again in 1 hour' }).setTimestamp()] });
  },
};
