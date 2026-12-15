const { connectDB, closeDB } = require("../config/db");

const sampleData = {
    Cities: [
        { city_id: "C001", name: "Hebron", governorate: "Hebron" },
        { city_id: "C002", name: "Bethlehem", governorate: "Bethlehem" },
        { city_id: "C003", name: "Jerusalem", governorate: "Jerusalem" },
        { city_id: "C004", name: "Nablus", governorate: "Nablus" }
    ],

    Visitors: [
        {
            visitor_id: "V001", name: "Ahmad Khalil",
            email: "ahmad@example.com", age: 25, city_id: "C001",
            preferred_language: "Arabic",
            interests: ["History", "Heritage", "Culture"],
            created_at: new Date("2026-10-01")
        },
        {
            visitor_id: "V002", name: "Sara Ali",
            email: "sara@example.com", age: 22, city_id: "C002",
            preferred_language: "English",
            interests: ["Architecture", "History"],
            created_at: new Date("2026-10-05")
        },
        {
            visitor_id: "V003", name: "Omar Samir",
            email: "omar@example.com", age: 30, city_id: "C003",
            preferred_language: "Arabic",
            interests: ["Culture", "Religious Heritage"],
            created_at: new Date("2026-10-10")
        }
    ],

    Guides: [
        {
            guide_id: "G001", name: "Mohammad Saleh", city_id: "C001",
            languages: ["Arabic", "English"],
            specialties: ["History", "Heritage"],
            experience_years: 8,
            description: "Experienced heritage tour guide."
        },
        {
            guide_id: "G002", name: "Lina Ahmad", city_id: "C002",
            languages: ["Arabic", "English"],
            specialties: ["Architecture", "Culture"],
            experience_years: 5,
            description: "Specialist in cultural tourism."
        },
        {
            guide_id: "G003", name: "Khaled Nasser", city_id: "C003",
            languages: ["Arabic"],
            specialties: ["Religious Heritage", "History"],
            experience_years: 10,
            description: "Historical and religious heritage guide."
        }
    ],

    Sites: [
        {
            site_id: "S001", name: "Old City of Hebron",
            city_id: "C001", category: "Historical",
            description: "A historic Palestinian heritage destination.",
            photos: [{ filename: "hebron-old-city.jpg", caption: "Old City of Hebron" }],
            tags: ["History", "Architecture", "Heritage"]
        },
        {
            site_id: "S002", name: "Church of the Nativity",
            city_id: "C002", category: "Religious",
            description: "A historic religious heritage site in Bethlehem.",
            photos: [{ filename: "church-nativity.jpg", caption: "Church of the Nativity" }],
            tags: ["Religion", "History", "Culture"]
        },
        {
            site_id: "S003", name: "Old City of Jerusalem",
            city_id: "C003", category: "Historical",
            description: "A historic city with rich cultural heritage.",
            photos: [{ filename: "jerusalem-old-city.jpg", caption: "Old City of Jerusalem" }],
            tags: ["History", "Culture", "Architecture"]
        },
        {
            site_id: "S004", name: "Sebastia Archaeological Site",
            city_id: "C004", category: "Archaeological",
            description: "An archaeological heritage destination.",
            photos: [{ filename: "sebastia.jpg", caption: "Sebastia archaeological site" }],
            tags: ["Archaeology", "History"]
        }
    ],

    Guesthouses: [
        {
            guesthouse_id: "GH001", name: "Hebron Heritage Guesthouse",
            city_id: "C001",
            description: "A sample guesthouse in Hebron.",
            services: ["WiFi", "Breakfast"],
            price_per_night: 40, currency: "USD",
            photos: [{ filename: "hebron-guesthouse.jpg", caption: "Guesthouse room" }]
        },
        {
            guesthouse_id: "GH002", name: "Bethlehem Guesthouse",
            city_id: "C002",
            description: "A sample guesthouse in Bethlehem.",
            services: ["WiFi", "Breakfast", "Parking"],
            price_per_night: 55, currency: "USD",
            photos: [{ filename: "bethlehem-guesthouse.jpg", caption: "Guesthouse" }]
        }
    ],

    Bookings: [
        {
            booking_id: "B001", visitor_id: "V001",
            booking_type: "tour", guide_id: "G001", site_id: "S001",
            booking_date: new Date("2026-12-01"),
            visit_date: new Date("2026-12-20"), status: "confirmed"
        },
        {
            booking_id: "B002", visitor_id: "V002",
            booking_type: "accommodation", guesthouse_id: "GH002",
            booking_date: new Date("2026-12-02"),
            visit_date: new Date("2026-12-25"), status: "requested"
        },
        {
            booking_id: "B003", visitor_id: "V003",
            booking_type: "tour", guide_id: "G003", site_id: "S003",
            booking_date: new Date("2026-11-01"),
            visit_date: new Date("2026-11-10"), status: "completed"
        },
        {
            booking_id: "B004", visitor_id: "V001",
            booking_type: "tour", guide_id: "G001", site_id: "S001",
            booking_date: new Date("2026-12-05"),
            visit_date: new Date("2026-12-15"), status: "cancelled"
        }
    ],

    Reviews: [
        {
            review_id: "R001", visitor_id: "V001",
            site_id: "S001", guide_id: "G001", rating: 5,
            comment: "Excellent historical tour.",
            created_at: new Date("2026-11-11")
        },
        {
            review_id: "R002", visitor_id: "V002",
            site_id: "S002", guide_id: "G002", rating: 4,
            comment: "A very interesting experience.",
            created_at: new Date("2026-11-12")
        },
        {
            review_id: "R003", visitor_id: "V003",
            site_id: "S003", guide_id: "G003", rating: 5,
            comment: "Wonderful cultural experience.",
            created_at: new Date("2026-11-13")
        },
        {
            review_id: "R004", visitor_id: "V001",
            site_id: "S001", guide_id: "G001", rating: 4,
            comment: "Helpful and informative guide.",
            created_at: new Date("2026-11-14")
        },
        {
            review_id: "R005", visitor_id: "V002",
            site_id: "S001", guide_id: "G001", rating: 5,
            comment: "I enjoyed the heritage tour.",
            created_at: new Date("2026-11-15")
        }
    ]
};

const idFields = {
    Cities: "city_id",
    Visitors: "visitor_id",
    Guides: "guide_id",
    Sites: "site_id",
    Guesthouses: "guesthouse_id",
    Bookings: "booking_id",
    Reviews: "review_id"
};

async function seedDatabase() {
    const db = await connectDB();

    for (const name in sampleData) {
        const collection = db.collection(name);
        const idField = idFields[name];

        for (const doc of sampleData[name]) {
            await collection.updateOne(
                { [idField]: doc[idField] },
                { $set: doc },
                { upsert: true }
            );
        }

        console.log(`${name}: ${sampleData[name].length} sample documents ready.`);
    }

    await createIndexes(db);
    console.log("Sample data and indexes are ready.");
}

async function createIndexes(db) {
    await db.collection("Visitors").createIndex({ email: 1 }, { unique: true });
    await db.collection("Sites").createIndex({ city_id: 1, category: 1 });
    await db.collection("Bookings").createIndex({ visitor_id: 1, status: 1 });
    await db.collection("Bookings").createIndex({ visit_date: 1 });
    await db.collection("Reviews").createIndex({ site_id: 1, rating: -1 });
    await db.collection("Reviews").createIndex({ guide_id: 1 });

    console.log("Database indexes created.");
}

if (require.main === module) {
    seedDatabase()
        .catch(console.error)
        .finally(closeDB);
}

module.exports = seedDatabase;