const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

walkDir(path.join(__dirname, 'src/app'), function(filePath) {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let hasChanges = false;
    
    // First pattern: <Grid item xs={12} sm={6} md={3}>
    const regex1 = /<Grid\s+item\s+xs={(\d+)}(?:\s+sm={(\d+)})?(?:\s+md={(\d+)})?/g;
    let newContent = content.replace(regex1, (match, xs, sm, md) => {
        hasChanges = true;
        let props = [];
        if (xs) props.push(`xs: ${xs}`);
        if (sm) props.push(`sm: ${sm}`);
        if (md) props.push(`md: ${md}`);
        return `<Grid size={{ ${props.join(', ')} }}`;
    });

    // Second pattern: <Grid item xs={6}>
    const regex2 = /<Grid\s+item\s+xs={(\d+)}>/g;
    newContent = newContent.replace(regex2, (match, xs) => {
        hasChanges = true;
        return `<Grid size={{ xs: ${xs} }}>`;
    });
    
    if (newContent !== content) {
        fs.writeFileSync(filePath, newContent, 'utf8');
        console.log(`Updated ${filePath}`);
    }
  }
});
