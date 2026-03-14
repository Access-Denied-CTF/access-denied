// populates the phase 3 products collection with ocean fish
import { Client, Databases, ID, Query } from 'node-appwrite';

const PHASE_DB = 'PhaseThree';
const PRODUCTS_COLLECTION = 'products';

const PRODUCTS = [
    { fish_id: 'anglerfish', name: 'Anglerfish', description: 'ambush predator with a bioluminescent lure that attracts prey in total darkness. females can be 60 times larger than males.', price_per_kg: 148, category: 'predator', depth_range: '200-2000m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Anglerfish.svg/480px-Anglerfish.svg.png' },
    { fish_id: 'gulper-eel', name: 'Gulper Eel', description: 'enormous hinged mouth capable of swallowing prey larger than itself. tail ends in a glowing organ used to lure prey.', price_per_kg: 152, category: 'deep-dweller', depth_range: '500-3000m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Eurypharynx_pelecanoides.png/480px-Eurypharynx_pelecanoides.png' },
    { fish_id: 'barreleye', name: 'Barreleye', description: 'transparent skull reveals upward-pointing tubular eyes that detect silhouettes above. one of the most bizarre fish in the ocean.', price_per_kg: 155, category: 'bioluminescent', depth_range: '600-800m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Opisthoproctus_soleatus.png/480px-Opisthoproctus_soleatus.png' },
    { fish_id: 'vampire-squid', name: 'Vampire Squid', description: 'ancient cephalopod with webbed arms and bioluminescent photophores across its body. despite its name, it feeds on organic debris.', price_per_kg: 142, category: 'cephalopod', depth_range: '600-1200m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Vampyroteuthis_infernalis.jpg/480px-Vampyroteuthis_infernalis.jpg' },
    { fish_id: 'viperfish', name: 'Viperfish', description: 'needle-like fangs so long they curve back toward the eyes. uses photophores along its belly to lure prey in the dark.', price_per_kg: 146, category: 'predator', depth_range: '250-1500m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Chauliodus_sloani.jpg/480px-Chauliodus_sloani.jpg' },
    { fish_id: 'lanternfish', name: 'Lanternfish', description: 'tiny but the most abundant vertebrate on earth, producing light through rows of photophores along its belly.', price_per_kg: 138, category: 'bioluminescent', depth_range: '200-1000m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/Symbolophorus_barnardi.jpg/480px-Symbolophorus_barnardi.jpg' },
    { fish_id: 'fangtooth', name: 'Fangtooth', description: 'largest teeth relative to body size of any fish in the ocean. survives extreme pressures at great depths.', price_per_kg: 150, category: 'predator', depth_range: '500-5000m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Anoplogaster_cornuta_2.jpg/480px-Anoplogaster_cornuta_2.jpg' },
    { fish_id: 'giant-isopod', name: 'Giant Isopod', description: 'massive ocean crustacean that can survive years without food. related to woodlice but can reach 50cm in length.', price_per_kg: 158, category: 'crustacean', depth_range: '170-2500m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Bathynomus_giganteus.jpg/480px-Bathynomus_giganteus.jpg' },
    { fish_id: 'dragonfish', name: 'Dragonfish', description: 'produces red bioluminescence invisible to most ocean creatures, giving it a stealth advantage when hunting.', price_per_kg: 144, category: 'bioluminescent', depth_range: '200-1500m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/PSM_V23_D086_The_deep_sea_fish_stomias_boa.jpg/480px-PSM_V23_D086_The_deep_sea_fish_stomias_boa.jpg' },
    { fish_id: 'blobfish', name: 'Blobfish', description: 'gelatinous body adapted to extreme pressure. appears normal at depth but becomes iconic blob shape at the surface.', price_per_kg: 140, category: 'deep-dweller', depth_range: '600-1200m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Psychrolutes_marcidus_%28wikimedia%29.jpg/480px-Psychrolutes_marcidus_%28wikimedia%29.jpg' },
    { fish_id: 'oarfish', name: 'Oarfish', description: 'the longest bony fish alive, reaching up to 11 meters. likely the origin of ancient sea serpent legends.', price_per_kg: 160, category: 'deep-dweller', depth_range: '200-1000m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Regalecus_glesne.png/480px-Regalecus_glesne.png' },
    { fish_id: 'hagfish', name: 'Hagfish', description: 'primitive jawless fish that produces massive amounts of protective slime. has barely changed in 300 million years.', price_per_kg: 136, category: 'scavenger', depth_range: '300-1800m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Eptatretus_stoutii.jpg/480px-Eptatretus_stoutii.jpg' },
    { fish_id: 'nautilus', name: 'Nautilus', description: 'living fossil with an ornate spiral shell that has survived 500 million years of evolution virtually unchanged.', price_per_kg: 145, category: 'cephalopod', depth_range: '100-700m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/NautilusCutawayLogarithmicSpiral.jpg/480px-NautilusCutawayLogarithmicSpiral.jpg' },
    { fish_id: 'coelacanth', name: 'Coelacanth', description: 'thought extinct for 65 million years until rediscovered in 1938. fins move in a pattern resembling walking.', price_per_kg: 155, category: 'deep-dweller', depth_range: '150-700m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Latimeria_chalumnae01.jpg/480px-Latimeria_chalumnae01.jpg' },
    { fish_id: 'giant-spider-crab', name: 'Giant Spider Crab', description: 'largest living arthropod with a leg span of up to 3.7 meters. despite its fearsome look, it is a gentle scavenger.', price_per_kg: 162, category: 'crustacean', depth_range: '50-600m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Macrocheira_kaempferi.jpg/480px-Macrocheira_kaempferi.jpg' },
    { fish_id: 'blue-ringed-octopus', name: 'Blue-Ringed Octopus', description: 'tiny but one of the most venomous creatures in the ocean. its bright blue rings flash as a warning to predators.', price_per_kg: 170, category: 'cephalopod', depth_range: '0-50m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Hapalochlaena_lunulata2.JPG/480px-Hapalochlaena_lunulata2.JPG' },
    { fish_id: 'mantis-shrimp', name: 'Mantis Shrimp', description: 'strikes with the force of a bullet and sees more colors than any animal. breaks aquarium glass with a single punch.', price_per_kg: 154, category: 'crustacean', depth_range: '10-1500m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/OdontodactylusScyllarus.jpg/480px-OdontodactylusScyllarus.jpg' },
    { fish_id: 'lionfish', name: 'Lionfish', description: 'venomous spines and bold stripes make it a stunning predator. invasive in many reefs, devastating native fish populations.', price_per_kg: 139, category: 'predator', depth_range: '1-300m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/66/Pterois_volitans_Manado-e_edit.jpg/480px-Pterois_volitans_Manado-e_edit.jpg' },
    { fish_id: 'sunfish', name: 'Ocean Sunfish', description: 'heaviest bony fish in the world, weighing up to 2,300 kg. resembles a massive swimming head with no tail.', price_per_kg: 135, category: 'deep-dweller', depth_range: '0-600m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Mola_mola2.jpg/480px-Mola_mola2.jpg' },
    { fish_id: 'dumbo-octopus', name: 'Dumbo Octopus', description: 'ear-like fins give it a cute appearance. the deepest-living octopus, found over 7,000 meters below the surface.', price_per_kg: 168, category: 'cephalopod', depth_range: '1000-7000m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/Grimpoteuthis_sp.jpg/480px-Grimpoteuthis_sp.jpg' },
    { fish_id: 'goblin-shark', name: 'Goblin Shark', description: 'protrusible jaw shoots forward to snatch prey. a living fossil unchanged for 125 million years.', price_per_kg: 175, category: 'predator', depth_range: '270-1300m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Mistukurina_owstoni_museum_victoria_-_head_detail.jpg/480px-Mistukurina_owstoni_museum_victoria_-_head_detail.jpg' },
    { fish_id: 'sea-pig', name: 'Sea Pig', description: 'plump ocean cucumber that walks on tube feet across the ocean floor. often found in groups of hundreds.', price_per_kg: 132, category: 'scavenger', depth_range: '1200-5000m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Scotoplanes_globosa.jpg/480px-Scotoplanes_globosa.jpg' },
    { fish_id: 'firefly-squid', name: 'Firefly Squid', description: 'entire body covered in photophores that produce brilliant blue light. found in massive glowing swarms.', price_per_kg: 143, category: 'bioluminescent', depth_range: '200-600m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Firefly_Squid.jpg/480px-Firefly_Squid.jpg' },
    { fish_id: 'frilled-shark', name: 'Frilled Shark', description: 'primitive shark with 300 trident-shaped teeth in 25 rows. hunts by lunging at prey like a snake.', price_per_kg: 165, category: 'predator', depth_range: '120-1500m', available: true, image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Chlamydoselachus_anguineus_head.jpg/480px-Chlamydoselachus_anguineus_head.jpg' }
];

// main handler - clears existing products and seeds fresh catalog
export default async ({ req, res, log, error }) => {
    try {
        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);

        // delete existing products first
        try {
            const existing = await databases.listDocuments(PHASE_DB, PRODUCTS_COLLECTION, [Query.limit(100)]);
            for (const doc of existing.documents) {
                await databases.deleteDocument(PHASE_DB, PRODUCTS_COLLECTION, doc.$id);
            }
            log(`deleted ${existing.documents.length} existing products`);
        } catch (e) {
            log(`no existing products to delete: ${e.message}`);
        }

        let created = 0;
        for (const product of PRODUCTS) {
            await databases.createDocument(PHASE_DB, PRODUCTS_COLLECTION, ID.unique(), product);
            created++;
        }

        log(`seeding complete. created ${created} products.`);
        return res.json({ ok: true, message: `Seeded ${created} products.` });

    } catch (err) {
        error(`3-seed-products error: ${err.message}`);
        return res.json({ ok: false, message: 'Seed error: ' + err.message }, 500);
    }
};
