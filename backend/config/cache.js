/*
 * config/cache.js
 * ---------------
 * Creates and exports a single shared node-cache instance.
 * Using a singleton means every import gets the SAME cache object.
 *
 * Settings:
 *   stdTTL  : 60 seconds  (every entry expires after 60 s)
 *   checkperiod : 120 s   (how often the cache checks for expired keys)
 *
 * Cache key used in this project:
 *   'hubs:all'  → stores the full hubs array from MongoDB
 *
 * Usage:
 *   import cache from '../config/cache.js'
 *   cache.get('hubs:all')
 *   cache.set('hubs:all', data)
 *   cache.del('hubs:all')
 */

import NodeCache from 'node-cache'

// One shared instance for the whole application
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 })

export default cache
