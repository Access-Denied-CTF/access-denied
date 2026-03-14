// populates the phase 3 products collection with reef and ocean creatures
import { Client, Databases, ID, Query } from 'node-appwrite';

const PHASE_DB = 'PhaseThree';
const PRODUCTS_COLLECTION = 'products';

const PRODUCTS = [
    {
        fish_id: "blue-tang",
        name: "Blue Tang",
        description: "Forgets what it is doing every three seconds. Very blue, very confused, very iconic.",
        price_per_kg: 140,
        category: "exotic",
        depth_range: "2-40m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/blue-tang_b5f6f/view?project=access-denied-competition"
    },
    {
        fish_id: "seahorse",
        name: "Seahorse",
        description: "An equestrian noodle that swims upright. The dads are the ones who get pregnant, which is a massive flex.",
        price_per_kg: 145,
        category: "oddball",
        depth_range: "1-20m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/seahorse_d9e17/view?project=access-denied-competition"
    },
    {
        fish_id: "manta-ray",
        name: "Manta Ray",
        description: "A majestic sea flap-flap. Looks like an underwater stealth bomber but is actually just a gentle giant.",
        price_per_kg: 150,
        category: "exotic",
        depth_range: "0-120m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/manta-ray_4ad47/view?project=access-denied-competition"
    },
    {
        fish_id: "boxfish",
        name: "Boxfish",
        description: "A literal swimming cube. It breaks all the rules of aerodynamics but still tries its absolute best.",
        price_per_kg: 132,
        category: "oddball",
        depth_range: "1-40m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/boxfish_494e0/view?project=access-denied-competition"
    },
    {
        fish_id: "cowfish",
        name: "Cowfish",
        description: "A yellow box with horns. Looks like it wants to moo but is trapped underwater.",
        price_per_kg: 134,
        category: "oddball",
        depth_range: "1-50m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/cowfish_31535/view?project=access-denied-competition"
    },
    {
        fish_id: "butterflyfish",
        name: "Butterflyfish",
        description: "The ocean's flutterby. Wears bright yellow to make sure everyone on the reef knows how pretty it is.",
        price_per_kg: 136,
        category: "reef",
        depth_range: "2-20m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/butterflyfish_0c5e5/view?project=access-denied-competition"
    },
    {
        fish_id: "emperor-angelfish",
        name: "Emperor Angelfish",
        description: "Wears an incredibly loud striped suit. Walks around acting like it is the absolute boss of the coral reef.",
        price_per_kg: 141,
        category: "exotic",
        depth_range: "1-100m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/emperor-angelfish_6967f/view?project=access-denied-competition"
    },
    {
        fish_id: "parrotfish",
        name: "Parrotfish",
        description: "Eats dead coral and poops out fine white sand. You are welcome for those beautiful tropical beaches.",
        price_per_kg: 139,
        category: "reef",
        depth_range: "1-30m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/parrotfish_7e73d/view?project=access-denied-competition"
    },
    {
        fish_id: "surgeonfish",
        name: "Surgeonfish",
        description: "Has built-in scalpels on its tail. Beautiful to look at, but will absolutely win in a knife fight.",
        price_per_kg: 137,
        category: "predator",
        depth_range: "2-40m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/surgeonfish_f4dc6/view?project=access-denied-competition"
    },
    {
        fish_id: "triggerfish",
        name: "Triggerfish",
        description: "Has a locked spine and a terrible temper. Will aggressively bite your scuba flippers if you get too close.",
        price_per_kg: 143,
        category: "predator",
        depth_range: "5-50m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/triggerfish_c1361/view?project=access-denied-competition"
    },
    {
        fish_id: "moorish-idol",
        name: "Moorish Idol",
        description: "A very picky eater with a long, elegant top fin. Unapologetically thinks it is better than you.",
        price_per_kg: 147,
        category: "exotic",
        depth_range: "3-180m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/moorish-idol_9d6b5/view?project=access-denied-competition"
    },
    {
        fish_id: "frogfish",
        name: "Frogfish",
        description: "A grumpy underwater sponge that uses a built-in fishing rod to catch dinner. Barely even knows how to swim.",
        price_per_kg: 133,
        category: "predator",
        depth_range: "5-100m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/frogfish_6d6ea/view?project=access-denied-competition"
    },
    {
        fish_id: "blenny",
        name: "Blenny",
        description: "A tiny fish with expressive eyes that lives in a hole and looks like a grumpy old man yelling at kids.",
        price_per_kg: 131,
        category: "reef",
        depth_range: "1-20m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/blenny_c2d3c/view?project=access-denied-competition"
    },
    {
        fish_id: "goby",
        name: "Goby",
        description: "Shares a house with a blind shrimp. The ultimate underwater college roommate situation.",
        price_per_kg: 130,
        category: "reef",
        depth_range: "1-30m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/goby_96747/view?project=access-denied-competition"
    },
    {
        fish_id: "dottyback",
        name: "Dottyback",
        description: "Small, incredibly colorful, and completely unhinged. Known to hold long-term grudges.",
        price_per_kg: 138,
        category: "reef",
        depth_range: "2-40m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/dottyback_e85ab/view?project=access-denied-competition"
    },
    {
        fish_id: "filefish",
        name: "Filefish",
        description: "Skin feels like actual sandpaper. Disguises itself as a piece of seagrass to avoid drama.",
        price_per_kg: 137,
        category: "oddball",
        depth_range: "2-30m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/filefish_8c54f/view?project=access-denied-competition"
    },
    {
        fish_id: "porcupinefish",
        name: "Porcupinefish",
        description: "A pufferfish but with permanent spikes. Basically looks like a very happy underwater dog.",
        price_per_kg: 142,
        category: "oddball",
        depth_range: "2-50m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/porcupinefish_5b7ad/view?project=access-denied-competition"
    },
    {
        fish_id: "batfish",
        name: "Batfish",
        description: "Looks like a burnt potato chip when it is young, then turns into a massive silver disc as an adult.",
        price_per_kg: 141,
        category: "oddball",
        depth_range: "5-30m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/batfish_5e7ca/view?project=access-denied-competition"
    },
    {
        fish_id: "squirrelfish",
        name: "Squirrelfish",
        description: "Has giant eyes because it really likes the night life. Very red, very awake, very caffeinated energy.",
        price_per_kg: 139,
        category: "reef",
        depth_range: "5-40m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/squirrelfish_d1bce/view?project=access-denied-competition"
    },
    {
        fish_id: "soldierfish",
        name: "Soldierfish",
        description: "The night watchman of the coral reef. Big eyes, red armor, takes its security job way too seriously.",
        price_per_kg: 138,
        category: "reef",
        depth_range: "5-50m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/soldierfish_4e5b1/view?project=access-denied-competition"
    },
    {
        fish_id: "jawfish",
        name: "Jawfish",
        description: "Builds a house out of rocks and spits sand at anyone who comes near its lawn.",
        price_per_kg: 140,
        category: "oddball",
        depth_range: "5-30m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/jawfish_a45d7/view?project=access-denied-competition"
    },
    {
        fish_id: "chromis",
        name: "Chromis",
        description: "Hangs out in massive sparkly blue clouds above the coral. Safety in numbers, bro.",
        price_per_kg: 131,
        category: "reef",
        depth_range: "2-20m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/chromis_1608c/view?project=access-denied-competition"
    },
    {
        fish_id: "hawkfish",
        name: "Hawkfish",
        description: "Sits on top of the coral like a tiny, colorful gargoyle and waits for food to pass by.",
        price_per_kg: 136,
        category: "predator",
        depth_range: "5-40m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/hawkfish_dfa90/view?project=access-denied-competition"
    },
    {
        fish_id: "damselfish",
        name: "Damselfish",
        description: "Tiny, cute, and violently territorial. Will confidently attack a scuba diver one hundred times its size.",
        price_per_kg: 132,
        category: "predator",
        depth_range: "1-25m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/damselfish_4ffd8/view?project=access-denied-competition"
    },
    {
        fish_id: "banggai-cardinalfish",
        name: "Banggai Cardinalfish",
        description: "Wears sharp black and white stripes. Looks like an underwater referee ready to call a foul.",
        price_per_kg: 134,
        category: "reef",
        depth_range: "1-5m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/banggai-cardinalfish_b97ed/view?project=access-denied-competition"
    },
    {
        fish_id: "royal-gramma",
        name: "Royal Gramma",
        description: "Half bright purple, half bright yellow. Couldn't decide on an outfit this morning so it just wore both.",
        price_per_kg: 139,
        category: "exotic",
        depth_range: "5-30m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/royal-gramma_8cc3b/view?project=access-denied-competition"
    },
    {
        fish_id: "peacock-mantis-shrimp",
        name: "Peacock Mantis Shrimp",
        description: "Punches with the speed of a bullet. A violently colorful, highly aggressive underwater superhero.",
        price_per_kg: 148,
        category: "predator",
        depth_range: "3-40m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/peacock-mantis-shrimp_0df2e/view?project=access-denied-competition"
    },
    {
        fish_id: "clown-triggerfish",
        name: "Clown Triggerfish",
        description: "Polka dots on the bottom, tiger stripes on top. An absolute fashion disaster but somehow pulls it off.",
        price_per_kg: 146,
        category: "predator",
        depth_range: "5-40m",
        available: true,
        image_url: "https://fra.cloud.appwrite.io/v1/storage/buckets/PhaseThree/files/clown-triggerfish_72d75/view?project=access-denied-competition"
    }
];

// main handler - clears existing products and seeds fresh catalog
export default async ({ req, res, log, error }) => {
    try {
        const client = new Client()
            .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_API_KEY);

        const databases = new Databases(client);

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

        log(`seeding complete. created ${created} ocean creatures.`);
        return res.json({ ok: true, message: `Seeded ${created} products.` });

    } catch (err) {
        error(`3-seed-products error: ${err.message}`);
        return res.json({ ok: false, message: 'Seed error: ' + err.message }, 500);
    }
};
