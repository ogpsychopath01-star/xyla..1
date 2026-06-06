const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { msToTime } = require('../../utils/format');
function parseDuration(str) {
  const units = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  const match = str.match(/^(\d+)([smhd])$/i);
  if (!match) return null;
  return parseInt(match[1]) * (units[match[2].toLowerCase()] || 0);
}
module.exports = {
  data: new SlashCommandBuilder().setName('giveaway').setDescription('Manage giveaways')
    .addSubcommand(s => s.setName('start').setDescription('Start a giveaway')
      .addStringOption(o => o.setName('duration').setDescription('Duration (e.g. 10m, 1h, 1d)').setRequired(true))
      .addStringOption(o => o.setName('prize').setDescription('Prize').setRequired(true))
      .addIntegerOption(o => o.setName('winners').setDescription('Number of winners').setMinValue(1).setMaxValue(25))
      .addChannelOption(o => o.setName('channel').setDescription('Channel (default: current)')))
    .addSubcommand(s => s.setName('end').setDescription('End a giveaway early').addStringOption(o => o.setName('message_id').setDescription('Giveaway message ID').setRequired(true)))
    .addSubcommand(s => s.setName('reroll').setDescription('Reroll a giveaway').addStringOption(o => o.setName('message_id').setDescription('Giveaway message ID').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('List active giveaways'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  userPerms: ['ManageGuild'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild.id;
    if (sub === 'start') {
      const dur = parseDuration(interaction.options.getString('duration'));
      if (!dur || dur < 10000) return interaction.reply({ content: '❌ Invalid duration! Min: 10s.', ephemeral: true });
      const prize = interaction.options.getString('prize');
      const winners = interaction.options.getInteger('winners') || 1;
      const ch = interaction.options.getChannel('channel') || interaction.channel;
      const endsAt = Date.now() + dur;
      const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('giveaway_enter').setLabel('🎉 Enter Giveaway').setStyle(ButtonStyle.Success));
      const e = new EmbedBuilder().setTitle('🎉 GIVEAWAY').setDescription(`**Prize:** ${prize}\n\nClick the button to enter!\n\nEnds: <t:${Math.floor(endsAt / 1000)}:R>`).addFields({ name: '🏆 Winners', value: `${winners}`, inline: true }, { name: '⏱️ Duration', value: msToTime(dur), inline: true }, { name: '📋 Entries', value: '0', inline: true }).setColor(0xFEE75C).setFooter({ text: `Hosted by ${interaction.user.tag}` }).setTimestamp(new Date(endsAt));
      const msg = await ch.send({ embeds: [e], components: [row] });
      client.db.prepare('INSERT INTO giveaways (guild_id, channel_id, message_id, prize, winners, ends_at, host_id) VALUES (?, ?, ?, ?, ?, ?, ?)').run(gid, ch.id, msg.id, prize, winners, endsAt, interaction.user.id);
      if (ch.id !== interaction.channel.id) await interaction.reply({ content: `✅ Giveaway started in ${ch}!`, ephemeral: true });
      else await interaction.reply({ content: '✅ Giveaway started!', ephemeral: true });
      // Schedule end
      setTimeout(async () => {
        const gw = client.db.prepare('SELECT * FROM giveaways WHERE message_id = ?').get(msg.id);
        if (!gw || gw.ended) return;
        const entries = client.db.prepare('SELECT user_id FROM giveaway_entries WHERE giveaway_id = ?').all(gw.id);
        if (!entries.length) { await msg.edit({ embeds: [e.setDescription('**No entries — no winners!**').setColor(0xED4245)], components: [] }); client.db.prepare('UPDATE giveaways SET ended = 1 WHERE id = ?').run(gw.id); return; }
        const shuffled = entries.sort(() => Math.random() - 0.5);
        const winnerIds = shuffled.slice(0, Math.min(winners, shuffled.length)).map(e => e.user_id);
        client.db.prepare('UPDATE giveaways SET ended = 1, winner_ids = ? WHERE id = ?').run(winnerIds.join(','), gw.id);
        const winnerMentions = winnerIds.map(id => `<@${id}>`).join(', ');
        await msg.edit({ embeds: [e.setTitle('🎉 GIVEAWAY ENDED').setDescription(`**Prize:** ${prize}\n\n🏆 **Winners:** ${winnerMentions}`).setColor(0x57F287)], components: [] });
        await ch.send({ content: `🎉 Congratulations ${winnerMentions}! You won **${prize}**!` });
      }, dur);
    }
    if (sub === 'list') {
      const gws = client.db.prepare('SELECT * FROM giveaways WHERE guild_id = ? AND ended = 0').all(gid);
      if (!gws.length) return interaction.reply({ content: '❌ No active giveaways.', ephemeral: true });
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🎉 Active Giveaways').setDescription(gws.map(g => `**${g.prize}** — ends <t:${Math.floor(g.ends_at / 1000)}:R> in <#${g.channel_id}>`).join('\n')).setColor(0xFEE75C).setTimestamp()] });
    }
    if (sub === 'end') {
      const msgId = interaction.options.getString('message_id');
      const gw = client.db.prepare('SELECT * FROM giveaways WHERE message_id = ? AND guild_id = ?').get(msgId, gid);
      if (!gw) return interaction.reply({ content: '❌ Giveaway not found.', ephemeral: true });
      client.db.prepare('UPDATE giveaways SET ended = 1 WHERE id = ?').run(gw.id);
      const entries = client.db.prepare('SELECT user_id FROM giveaway_entries WHERE giveaway_id = ?').all(gw.id);
      const winnerIds = entries.sort(() => Math.random() - 0.5).slice(0, gw.winners).map(e => e.user_id);
      const ch = interaction.guild.channels.cache.get(gw.channel_id);
      const msg = ch ? await ch.messages.fetch(msgId).catch(() => null) : null;
      if (msg) await msg.edit({ embeds: [new EmbedBuilder().setTitle('🎉 GIVEAWAY ENDED').setColor(0x57F287).setDescription(`**Prize:** ${gw.prize}\n\n🏆 **Winners:** ${winnerIds.map(id => `<@${id}>`).join(', ') || 'None'}`)] });
      await interaction.reply({ content: `✅ Giveaway ended! Winners: ${winnerIds.map(id => `<@${id}>`).join(', ') || 'None'}` });
    }
    if (sub === 'reroll') {
      const msgId = interaction.options.getString('message_id');
      const gw = client.db.prepare('SELECT * FROM giveaways WHERE message_id = ? AND guild_id = ?').get(msgId, gid);
      if (!gw) return interaction.reply({ content: '❌ Giveaway not found.', ephemeral: true });
      const entries = client.db.prepare('SELECT user_id FROM giveaway_entries WHERE giveaway_id = ?').all(gw.id);
      if (!entries.length) return interaction.reply({ content: '❌ No entries to reroll from.', ephemeral: true });
      const winnerIds = entries.sort(() => Math.random() - 0.5).slice(0, gw.winners).map(e => e.user_id);
      await interaction.reply({ content: `🎉 **Rerolled!** New winners: ${winnerIds.map(id => `<@${id}>`).join(', ')}` });
    }
  },
};
