// populates the phase 3 products collection with ocean fish
import { Client, Databases, ID } from 'node-appwrite';

const PHASE_DB = 'PhaseThree';
const PRODUCTS_COLLECTION = 'products';

const PRODUCTS = [
    { fish_id: 'anglerfish', name: 'Anglerfish', description: 'ambush predator with a bioluminescent lure that attracts prey in total darkness', price_per_kg: 148, category: 'predator', depth_range: '200-2000m', available: true },
    { fish_id: 'gulper-eel', name: 'Gulper Eel', description: 'enormous hinged mouth capable of swallowing prey larger than itself', price_per_kg: 152, category: 'deep-dweller', depth_range: '500-3000m', available: true },
    { fish_id: 'barreleye', name: 'Barreleye', description: 'transparent skull reveals upward-pointing tubular eyes that detect silhouettes above', price_per_kg: 155, category: 'bioluminescent', depth_range: '600-800m', available: true },
    { fish_id: 'vampire-squid', name: 'Vampire Squid', description: 'ancient cephalopod with webbed arms and bioluminescent photophores across its body', price_per_kg: 142, category: 'cephalopod', depth_range: '600-1200m', available: true },
    { fish_id: 'viperfish', name: 'Viperfish', description: 'needle-like fangs so long they curve back toward the eyes when the mouth is closed', price_per_kg: 146, category: 'predator', depth_range: '250-1500m', available: true },
    { fish_id: 'lanternfish', name: 'Lanternfish', description: 'tiny but abundant, producing light through rows of photophores along its belly', price_per_kg: 138, category: 'bioluminescent', depth_range: '200-1000m', available: true },
    { fish_id: 'fangtooth', name: 'Fangtooth', description: 'largest teeth relative to body size of any fish in the ocean', price_per_kg: 150, category: 'predator', depth_range: '500-5000m', available: true },
    { fish_id: 'giant-isopod', name: 'Giant Isopod', description: 'massive ocean crustacean that can survive years without food', price_per_kg: 158, category: 'crustacean', depth_range: '170-2500m', available: true },
    { fish_id: 'dragonfish', name: 'Dragonfish', description: 'produces red bioluminescence invisible to most ocean creatures, giving it a stealth advantage', price_per_kg: 144, category: 'bioluminescent', depth_range: '200-1500m', available: true },
    { fish_id: 'blobfish', name: 'Blobfish', description: 'gelatinous body adapted to extreme pressure, appears normal at depth but iconic at surface', price_per_kg: 140, category: 'deep-dweller', depth_range: '600-1200m', available: true },
    { fish_id: 'oarfish', name: 'Oarfish', description: 'the longest bony fish alive, reaching up to 11 meters in length', price_per_kg: 160, category: 'deep-dweller', depth_range: '200-1000m', available: true },
    { fish_id: 'hagfish', name: 'Hagfish', description: 'primitive jawless fish that produces massive amounts of protective slime when threatened', price_per_kg: 136, category: 'scavenger', depth_range: '300-1800m', available: true }
];

// main handler - inserts all 12 products into the collection
export default async ({ req, res, log, error }) => {
    try {
        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);

        let created = 0;
        for (const product of PRODUCTS) {
            await databases.createDocument(PHASE_DB, PRODUCTS_COLLECTION, ID.unique(), product);
            created++;
        }

        log(`Seeding complete. Created ${created} products.`);
        return res.json({ ok: true, message: `Seeded ${created} products.` });

    } catch (err) {
        error(`3-seed-products error: ${err.message}`);
        return res.json({ ok: false, message: 'Seed error: ' + err.message }, 500);
    }
};
