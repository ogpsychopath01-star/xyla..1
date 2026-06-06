const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('birthday').setDescription('Manage birthdays')
    .addSubcommand(s => s.setName('set').setDescription('Set your birthday').addIntegerOption(o => o.setName('month').setDescription('Month').setRequired(true).setMinValue(1).setMaxValue(12)).addIntegerOption(o => o.setName('day').setDescription('Day').setRequired(true).setMinValue(1).setMaxValue(31)))
    .addSubcommand(s => s.setName('remove').setDescription('Remove your birthday'))
    .addSubcommand(s => s.setName('check').setDescription('Check someone\'s birthday').addUserOption(o => o.setName('user').setDescription('User')))
    .addSubcommand(s => s.setName('upcoming').setDescription('View upcoming birthdays'))
    .addSubcommand(s => s.setName('channel').setDescription('[Admin] Set birthday announcement channel').addChannelOption(o => o.setName('channel').setDescription('Channel').setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)),
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild?.id;
    if (sub === 'set') {
      const month = interaction.options.getInteger('month');
      const day = interaction.options.getInteger('day');
      const d = new Date(2000, month - 1, day);
      if (d.getMonth() !== month - 1) return interaction.reply({ content: '❌ Invalid date!', ephemeral: true });
      client.db.prepare('INSERT INTO birthdays (user_id, guild_id, month, day) VALUES (?, ?, ?, ?) ON CONFLICT(user_id, guild_id) DO UPDATE SET month = ?, day = ?').run(interaction.user.id, gid, month, day, month, day);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('🎂 Birthday Set').setColor(0xFF69B4).setDescription(`Your birthday is set to **${d.toLocaleString('en-US', { month: 'long', day: 'numeric' })}**!`).setTimestamp()], ephemeral: true });
    }
    if (sub === 'remove') {
      client.db.prepare('DELETE FROM birthdays WHERE user_id = ? AND guild_id = ?').run(interaction.user.id, gid);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Birthday Removed').setColor(0xED4245).setTimestamp()], ephemeral: true });
    }
    if (sub === 'check') {
      const target = interaction.options.getUser('user') || interaction.user;
      const bday = client.db.prepare('SELECT * FROM birthdays WHERE user_id = ? AND guild_id = ?').get(target.id, gid);
      if (!bday) return interaction.reply({ content: `❌ ${target.username} hasn't set their birthday.`, ephemeral: true });
      const d = new Date(2000, bday.month - 1, bday.day);
      const label = d.toLocaleString('en-US', { month: 'long', day: 'numeric' });
      const now = new Date(); const next = new Date(now.getFullYear(), bday.month - 1, bday.day);
      if (next < now) next.setFullYear(now.getFullYear() + 1);
      const days = Math.ceil((next - now) / 86400000);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🎂 ${target.username}'s Birthday`).setDescription(`**${label}**\n${days === 0 ? '🎉 **Today!**' : `${days} days away!`}`).setColor(0xFF69B4).setThumbnail(target.displayAvatarURL()).setTimestamp()] });
    }
    if (sub === 'upcoming') {
      const now = new Date();
      const all = client.db.prepare('SELECT user_id, month, day FROM birthdays WHERE guild_id = ?').all(gid);
      if (!all.length) return interaction.reply({ content: '❌ No birthdays set.', ephemeral: true });
      const sorted = all.map(b => {
        const d = new Date(now.getFullYear(), b.month - 1, b.day);
        if (d < now) d.setFullYear(d.getFullYear() + 1);
        return { ...b, next: d, days: Math.ceil((d - now) / 86400000) };
      }).sort((a, b) => a.days - b.days).slice(0, 10);
      const lines = sorted.map(b => `<@${b.user_id}> — **${new Date(2000, b.month - 1, b.day).toLocaleString('en-US', { month: 'long', day: 'numeric' })}** (${b.days}d)`);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('🎂 Upcoming Birthdays').setDescription(lines.join('\n')).setColor(0xFF69B4).setTimestamp()] });
    }
    if (sub === 'channel') {
      const ch = interaction.options.getChannel('channel');
      client.db.prepare('INSERT INTO birthday_config (guild_id, channel_id) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET channel_id = ?').run(gid, ch.id, ch.id);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Birthday Channel Set').setColor(0xFF69B4).setDescription(`Birthday announcements → ${ch}`).setTimestamp()] });
    }
  },
};
