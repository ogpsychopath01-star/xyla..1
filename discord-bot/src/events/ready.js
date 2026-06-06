const { ActivityType } = require('discord.js');
const logger = require('../utils/logger');
const cron = require('node-cron');

const statuses = [
  { name: '/help | Xyla Bot', type: ActivityType.Watching },
  { name: '{guilds} servers', type: ActivityType.Watching },
  { name: '{users} users', type: ActivityType.Watching },
  { name: '600+ commands', type: ActivityType.Playing },
  { name: 'your server', type: ActivityType.Protecting },
];
let statusIndex = 0;

module.exports = {
  name: 'ready',
  once: true,
  execute(client) {
    logger.info(`✅ Logged in as ${client.user.tag} | ${client.guilds.cache.size} guilds | ${client.users.cache.size} users`);

    const updateStatus = () => {
      const s = statuses[statusIndex % statuses.length];
      const name = s.name
        .replace('{guilds}', client.guilds.cache.size)
        .replace('{users}', client.users.cache.size);
      client.user.setActivity(name, { type: s.type });
      statusIndex++;
    };

    updateStatus();
    setInterval(updateStatus, 30000);

    // Birthday checker
    cron.schedule('0 * * * *', () => checkBirthdays(client));

    // Reminder checker
    cron.schedule('* * * * *', () => checkReminders(client));

    // Giveaway checker
    cron.schedule('* * * * *', () => checkGiveaways(client));

    // Poll checker
    cron.schedule('* * * * *', () => checkPolls(client));
  },
};

async function checkBirthdays(client) {
  try {
    const now = new Date();
    const day = now.getDate(), month = now.getMonth() + 1;
    const birthdays = client.db.prepare('SELECT * FROM birthdays WHERE day = ? AND month = ?').all(day, month);
    const configs = client.db.prepare('SELECT * FROM birthday_config WHERE channel_id IS NOT NULL').all();

    for (const cfg of configs) {
      const guild = client.guilds.cache.get(cfg.guild_id);
      if (!guild) continue;
      const channel = guild.channels.cache.get(cfg.channel_id);
      if (!channel) continue;

      for (const bday of birthdays) {
        const member = guild.members.cache.get(bday.user_id);
        if (!member) continue;
        const msg = (cfg.message || 'Happy Birthday {user}! 🎂').replace('{user}', member.toString());
        await channel.send(msg).catch(() => {});
        if (cfg.role_id) {
          const role = guild.roles.cache.get(cfg.role_id);
          if (role) {
            member.roles.add(role).catch(() => {});
            setTimeout(() => member.roles.remove(role).catch(() => {}), 86400000);
          }
        }
      }
    }
  } catch (e) {}
}

async function checkReminders(client) {
  try {
    const now = Math.floor(Date.now() / 1000);
    const reminders = client.db.prepare('SELECT * FROM reminders WHERE remind_at <= ? AND completed = 0').all(now);

    for (const r of reminders) {
      try {
        const { EmbedBuilder } = require('discord.js');
        const embed = new EmbedBuilder().setColor(0x5865F2).setTitle('⏰ Reminder!').setDescription(r.reminder).setTimestamp();
        if (r.dm) {
          const user = await client.users.fetch(r.user_id).catch(() => null);
          if (user) await user.send({ embeds: [embed] }).catch(() => {});
        } else {
          const channel = client.channels.cache.get(r.channel_id);
          if (channel) await channel.send({ content: `<@${r.user_id}>`, embeds: [embed] }).catch(() => {});
        }
        client.db.prepare('UPDATE reminders SET completed = 1 WHERE id = ?').run(r.id);
      } catch (e) {}
    }
  } catch (e) {}
}

async function checkGiveaways(client) {
  try {
    const now = Math.floor(Date.now() / 1000);
    const giveaways = client.db.prepare('SELECT * FROM giveaways WHERE ended = 0 AND paused = 0 AND ends_at <= ?').all(now);

    for (const g of giveaways) {
      try {
        await endGiveaway(client, g);
      } catch (e) {}
    }
  } catch (e) {}
}

async function endGiveaway(client, g) {
  const { EmbedBuilder } = require('discord.js');
  client.db.prepare('UPDATE giveaways SET ended = 1 WHERE id = ?').run(g.id);
  const channel = client.channels.cache.get(g.channel_id);
  if (!channel) return;

  let entries = JSON.parse(g.entries || '[]');
  const winners = [];
  const pool = [...entries];

  for (let i = 0; i < g.winners && pool.length > 0; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    winners.push(pool.splice(idx, 1)[0]);
  }

  const msg = await channel.messages.fetch(g.message_id).catch(() => null);
  const winnerMentions = winners.map(id => `<@${id}>`).join(', ') || 'No valid entries';
  const embed = new EmbedBuilder()
    .setTitle('🎉 Giveaway Ended!')
    .setDescription(`**Prize:** ${g.prize}\n**Winners:** ${winnerMentions}\n**Entries:** ${entries.length}`)
    .setColor(0xFFD700).setTimestamp();

  if (msg) await msg.edit({ embeds: [embed], components: [] }).catch(() => {});
  await channel.send({ content: winners.length ? `🎉 Congratulations ${winnerMentions}! You won **${g.prize}**!` : '😔 No valid entries for this giveaway.` }).catch(() => {});
}

async function checkPolls(client) {
  try {
    const now = Math.floor(Date.now() / 1000);
    const polls = client.db.prepare('SELECT * FROM polls WHERE ended = 0 AND ends_at IS NOT NULL AND ends_at <= ?').all(now);
    for (const p of polls) {
      client.db.prepare('UPDATE polls SET ended = 1 WHERE id = ?').run(p.id);
      const channel = client.channels.cache.get(p.channel_id);
      if (channel) {
        const options = JSON.parse(p.options || '[]');
        const votes = JSON.parse(p.votes || '{}');
        const results = options.map((opt, i) => `${i + 1}. ${opt}: **${Object.values(votes).filter(v => v == i).length} votes**`).join('\n');
        await channel.send({ content: `📊 Poll **"${p.question}"** has ended!\n${results}` }).catch(() => {});
      }
    }
  } catch (e) {}
}
