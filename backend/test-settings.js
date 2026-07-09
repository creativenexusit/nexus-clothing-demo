const mongoose = require('mongoose');
const Settings = require('./src/models/system/Settings');

mongoose.connect('mongodb://127.0.0.1:27017/clothing-brand-db').then(async () => {
  const s = await Settings.findOne();
  console.log("Light Logo:", s.company.lightLogo);
  console.log("Dark Logo:", s.company.darkLogo);
  console.log("Favicon:", s.company.favicon);
  process.exit(0);
});
