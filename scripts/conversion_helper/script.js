const fs = require('fs');
const path = require('path');

const dir = process.argv[2] || '.';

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

            if (data.type !== 'ascendant_arcana:enchantment_recipe' || !('magical_scrap_cost' in data)) {
                continue;
            }

            const level = {
                level_cost: data.level_cost,
                primary_ingredient: data.primary_ingredient,
                scrap_stack: {
                    count: data.magical_scrap_cost,
                    ingredient: { item: "ascendant_arcana:enchanted_scrap" }
                }
            };

            if (data.secondary_ingredient) {
                level.secondary_ingredient = data.secondary_ingredient;
            }

            const newData = {
                type: data.type,
                enchantment: data.enchantment,
                levels: [level]
            };

            fs.writeFileSync(fullPath, JSON.stringify(newData, null, 2));
            console.log(`Converted: ${fullPath}`);
        }
    }
}

processDirectory(dir);