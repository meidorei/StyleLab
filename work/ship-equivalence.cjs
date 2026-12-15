// Run the same checks against the unzipped copy of outputs/StyleLab-source.zip.
const path=require('node:path');
const checkBuild=require('./equivalence.cjs');
const preview=path.join(__dirname,'qa','release-check','StyleLab','index.html');
checkBuild(preview).catch(e=>{console.error(e);process.exitCode=1});
