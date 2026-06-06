const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOrCreateEco } = require('../../utils/economy');
const { msToTime } = require('../../utils/format');
const outcomes = [
  'A kind stranger gave you', 'A passing pigeon dropped', 'You found under a couch cushion',
  'Someone felt sorry and gave you', 'A generous rich person donated',
];
module.exports = {
  data: new SlashCommandBuilder().setName('beg').setDescription('Beg for coins (shame...)'),
  cooldown: 2,
  async execute(client, interaction) {
    const eco = getOrCreateEco(client, interaction.user.id, interaction.guild?.id);
    const now = Date.now(); const cd = 60000;
    if (eco.beg_last && now - eco.beg_last < cd) return interaction.reply({ embeds: [new EmbedBuilder().setTitle('⏰ No More Begging').setColor(0xED4245).setDescription(`Wait **${msToTime(cd - (now - eco.beg_last))}**`).setTimestamp()] });
    if (Math.random() < 0.3) { client.db.prepare('UPDATE economy SET beg_last = ? WHERE user_id = ? AND guild_id = ?').run(now, interaction.user.id, interaction.guild?.id || 'global'); return interaction.reply({ embeds: [new EmbedBuilder().setTitle('😔 Rejected').setColor(0xED4245).setDescription('Everyone ignored your begging...').setTimestamp()] }); }
    const amount = Math.floor(Math.random() * 200) + 10;
    client.db.prepare('UPDATE economy SET wallet = wallet + ?, beg_last = ? WHERE user_id = ? AND guild_id = ?').run(amount, now, interaction.user.id, interaction.guild?.id || 'global');
    const msg = outcomes[Math.floor(Math.random() * outcomes.length)];
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🙏 Begging').setColor(0x57F287).setDescription(`${msg} **${amount.toLocaleString()}** coins!`).setTimestamp()] });
  },
};
