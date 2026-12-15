const fs = require('node:fs')
const path = require('node:path')
const sharp = require(path.join(path.dirname(process.execPath),'../node_modules/sharp'))
const assets = require('./media.json')
const localFile = path.join(__dirname, 'media.local.json')
const paths = fs.existsSync(localFile) ? JSON.parse(fs.readFileSync(localFile, 'utf8')) : {}
const inputs = assets.map(({ name }) => paths[name] || path.join(__dirname, 'originals', name + '.png'))
const missing = assets.filter((_, i) => !fs.existsSync(inputs[i]))
if (missing.length) {
  throw new Error('Missing source images in work/originals or work/media.local.json: ' + missing.map(a => a.name).join(', '))
}
;(async () => {
  for (const [i, asset] of assets.entries()) {
    const info = await sharp(inputs[i])
      .resize({ width: asset.width, withoutEnlargement: true })
      .webp({ quality: asset.quality ?? 90, alphaQuality: 95, effort: 6 })
      .toFile(path.join(__dirname, 'src/media', asset.name + '.webp'))
    console.log(asset.name, info)
  }
})()
