const fs = require('fs');
const path = require('path');

const dir = process.argv[2] || '.';

const requiredPowerByLevelCost = {
    1: 5,
    2: 10,
    3: 15,
    4: 18,
    5: 20,
    6: 30,
    7: 40,
    8: 45,
    9: 50,
    10: 70,
    11: 80,
    12: 100,
    13: 120,
    14: 140
};

function processDirectory(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });

    for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name);

        if (entry.isDirectory()) {
            processDirectory(fullPath);
        } else if (entry.isFile() && entry.name.endsWith('.json')) {
            let data;
            try {
                data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
            } catch (e) {
                console.error(`Skipping ${fullPath}: Invalid JSON`);
                continue;
            }

            if (data.type !== 'ascendant_arcana:enchantment_recipe' || !Array.isArray(data.levels) || data.levels.length === 0) {
                continue;
            }

            const levelCost = data.levels[0].level_cost;
            if (!(levelCost in requiredPowerByLevelCost)) {
                console.error(`Skipping ${fullPath}: No required power mapping for level cost ${levelCost}`);
                continue;
            }

            const newData = {
                type: data.type,
                enchantment: data.enchantment,
                required_power: requiredPowerByLevelCost[levelCost],
                levels: data.levels
            };

            fs.writeFileSync(fullPath, JSON.stringify(newData, null, 2));
            console.log(`Updated: ${fullPath} (level cost ${levelCost} -> required power ${newData.required_power})`);
        }
    }
}

processDirectory(dir);
