const fs = require('fs');
const { globSync } = require('glob');

const files = globSync('resources/js/pages/**/*.tsx');

files.forEach((file) => {
    let content = fs.readFileSync(file, 'utf8');

    if (
        content.includes('confirm(') &&
        !content.includes('confirmPassword') &&
        !content.includes('confirmAction')
    ) {
        let changed = false;

        if (!content.includes('confirmAction')) {
            content =
                "import { confirmAction } from '@/lib/alerts';\n" + content;
            changed = true;
        }

        if (content.includes('if (!confirm(')) {
            content = content.replace(
                /if \(!confirm\((.*?)\)\)/g,
                'if (!(await confirmAction("Confirm Action", $1)))',
            );
            changed = true;
        }

        if (content.includes('if (confirm(')) {
            content = content.replace(
                /if \(confirm\((.*?)\)\)/g,
                'if (await confirmAction("Confirm Action", $1))',
            );
            changed = true;
        }

        // Also handle window.confirm cases (e.g., Schedules.tsx)
        if (content.includes('window.confirm(')) {
            content = content.replace(
                /window\.confirm\((.*?)\)/g,
                'await confirmAction("Confirm Action", $1)',
            );
            changed = true;
        }

        if (changed) {
            fs.writeFileSync(file, content);
            console.log(`Updated ${file}`);
        }
    }
});
console.log('Migration complete.');
