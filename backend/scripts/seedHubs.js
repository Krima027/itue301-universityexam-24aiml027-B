/*
 * scripts/seedHubs.js
 * --------------------
 * Seeds initial hub data into MongoDB.
 *
 * Idempotent: if a hub with the same name already exists it is skipped.
 * At least one hub is non-operational (exam requirement).
 *
 * Run from the backend/ folder:
 *   node scripts/seedHubs.js
 */

import 'dotenv/config'
import mongoose from 'mongoose'
import Hub from '../models/Hub.js'

const HUBS = [
  { name: 'Delhi Central Hub',   city: 'Delhi',     pincode: '110001', isOperational: true  },
  { name: 'Mumbai Gateway Hub',  city: 'Mumbai',    pincode: '400001', isOperational: true  },
  { name: 'Chennai South Hub',   city: 'Chennai',   pincode: '600001', isOperational: true  },
  { name: 'Kolkata East Hub',    city: 'Kolkata',   pincode: '700001', isOperational: true  },
  { name: 'Bangalore Tech Hub',  city: 'Bangalore', pincode: '560001', isOperational: true  },
  { name: 'Ahmedabad West Hub',  city: 'Ahmedabad', pincode: '380001', isOperational: false }, // non-operational
]

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB')

    let created = 0
    let skipped = 0

    for (const hubData of HUBS) {
      const existing = await Hub.findOne({ name: hubData.name })
      if (existing) {
        console.log(`  SKIP  ${hubData.name} (already exists)`)
        skipped++
      } else {
        await Hub.create(hubData)
        console.log(`  CREATE ${hubData.name} [${hubData.isOperational ? 'operational' : 'NON-OPERATIONAL'}]`)
        created++
      }
    }

    console.log(`\nSeeding complete: ${created} created, ${skipped} skipped.`)
  } catch (err) {
    console.error('Seed error:', err.message)
  } finally {
    await mongoose.disconnect()
    console.log('Disconnected from MongoDB.')
  }
}

seed()
