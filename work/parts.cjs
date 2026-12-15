// Source paths, in load order. Both offline targets use this exact manifest.
const css=[
  'site','dialogs','responsive','scenes','visual','motion','layout','ux','lab',
  'library/materials','library/covers','library/gallery',
  'studio/shell','studio/shared','studio/print','studio/shop','studio/sound',
  'studio/feed','studio/workspace','studio/metrics','studio/play','studio/equipment','studio/variants',
  'interactions/controls','interactions/gestures','interactions/loaders','library/selects'
];
const js=[
  'foundations','catalog','scenes','visual','motion','layout','ux',
  'library/registry','library/classics','library/movements','library/products',
  'library/finishes','library/editions',
  'interactions/controls','interactions/gestures','interactions/loaders',
  'library/sources','library/materials','library/presets','library/covers',
  'studio/shared','studio/print','studio/shop','studio/sound',
  'studio/feed','studio/workspace','studio/metrics','studio/play',
  'lab','library/selects','studio/shell','library/gallery','app'
];
module.exports={css,js};
