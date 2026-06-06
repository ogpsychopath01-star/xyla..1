const { readdirSync } = require('fs');
const path = require('path');
const logger = require('../utils/logger');

async function loadEvents(client) {
  const eventsPath = path.join(__dirname, '..', 'events');
  const files = readdirSync(eventsPath).filter(f => f.endsWith('.js'));
  let loaded = 0;

  for (const file of files) {
    try {
      const event = require(path.join(eventsPath, file));
      if (event.once) {
        client.once(event.name, (...args) => event.execute(client, ...args));
      } else {
        client.on(event.name, (...args) => event.execute(client, ...args));
      }
      loaded++;
    } catch (e) {
      logger.error(`Failed to load event ${file}: ${e.message}`);
    }
  }

  logger.info(`Loaded ${loaded} events`);
}

module.exports = { loadEvents };
