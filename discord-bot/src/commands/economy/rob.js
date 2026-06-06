const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOrCreateEco } = require('../../utils/economy');
const { msToTime } = require('../../utils/format');
module.exports = {
  data: new SlashCommandBuilder().setName('rob').setDescription('Try to rob another user')
    .addUserOption(o => o.setName('target').setDescription('User to rob').setRequired(true)),
  cooldown: 5,
  async execute(client, interaction) {
    const target = interaction.options.getMember('target');
    if (target.id === interaction.user.id) return interaction.reply({ content: '❌ Can\'t rob yourself!', ephemeral: true });
    if (target.user.bot) return interaction.reply({ content: '❌ Can\'t rob a bot!', ephemeral: true });
    const robberEco = getOrCreateEco(client, interaction.user.id, interaction.guild?.id);
    const victimEco = getOrCreateEco(client, target.id, interaction.guild?.id);
    const now = Date.now(); const cd = 3600000;
    if (robberEco.rob_last && now - robberEco.rob_last < cd) {
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('⏰ Cooldown').setColor(0xED4245).setDescription(`Wait **${msToTime(cd - (now - robberEco.rob_last))}** before robbing again.`).setTimestamp()] });
    }
    if (victimEco.wallet < 100) return interaction.reply({ content: '❌ Target has less than 100 coins — not worth it!', ephemeral: true });
    const success = Math.random() < 0.45;
    client.db.prepare('UPDATE economy SET rob_last = ? WHERE user_id = ? AND guild_id = ?').run(now, interaction.user.id, interaction.guild?.id || 'global');
    if (success) {
      const stolen = Math.floor(victimEco.wallet * (Math.random() * 0.3 + 0.1));
      client.db.prepare('UPDATE economy SET wallet = wallet + ? WHERE user_id = ? AND guild_id = ?').run(stolen, interaction.user.id, interaction.guild?.id || 'global');
      client.db.prepare('UPDATE economy SET wallet = wallet - ? WHERE user_id = ? AND guild_id = ?').run(stolen, target.id, interaction.guild?.id || 'global');
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('🦹 Rob Successful!').setColor(0x57F287).setDescription(`You robbed **${target.user.username}** and got **${stolen.toLocaleString()}** coins!`).setTimestamp()] });
    } else {
      const fine = Math.floor(robberEco.wallet * 0.15);
      client.db.prepare('UPDATE economy SET wallet = wallet - ? WHERE user_id = ? AND guild_id = ?').run(Math.min(fine, robberEco.wallet), interaction.user.id, interaction.guild?.id || 'global');
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('🚔 Caught!').setColor(0xED4245).setDescription(`You were caught robbing **${target.user.username}** and fined **${fine.toLocaleString()}** coins!`).setTimestamp()] });
    }
  },
};
