const iplSets = [
    { name: "Jos Buttler", basePrice: 2.0, role: "WK", set: "Marquee 1", setId: 1, order: 1 },
    { name: "Shreyas Iyer", basePrice: 2.0, role: "Batter", set: "Marquee 1", setId: 1, order: 2 },
    { name: "Rishabh Pant", basePrice: 2.0, role: "WK-Batter", set: "Marquee 1", setId: 1, order: 3 },
    { name: "Mitchell Starc", basePrice: 2.0, role: "Bowler", set: "Marquee 1", setId: 1, order: 4 },
    { name: "Mohammed Shami", basePrice: 2.0, role: "Bowler", set: "Capped Bowlers", setId: 2, order: 1 },
    { name: "David Miller", basePrice: 1.5, role: "Batter", set: "Capped Batters", setId: 3, order: 1 },
    // ... Repeat for 400 players following this schema
];

async function initializeDatabase() {
    const batch = writeBatch(db);
    iplSets.forEach(p => {
        const ref = doc(collection(db, "auction_players"));
        batch.set(ref, { ...p, status: "unsold" });
    });
    await batch.commit();
    console.log("Database Ready!");
}