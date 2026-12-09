const path = require('path');
const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const fs = require('fs');
const { sequelize } = require('./models');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layouts/layout');

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', routes);

app.use((req, res) => {
  res.status(404).render('pages/error', { title: 'Halaman Tidak Ditemukan', message: 'Halaman yang Anda cari tidak tersedia.', status: 404 });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).render('pages/error', {
    title: 'Terjadi Kesalahan',
    message: err.message || 'Terjadi kesalahan pada server.',
    status: err.status || 500
  });
});

async function start() {
  await sequelize.authenticate();
  await sequelize.query('PRAGMA foreign_keys = ON');
  const databasePath = path.join(__dirname, 'database', 'splitmate.sqlite');
  if (fs.existsSync(databasePath)) {
    const backupPath = path.join(__dirname, 'database', `splitmate-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.sqlite`);
    await fs.promises.copyFile(databasePath, backupPath);
    console.log(`Database backup: ${backupPath}`);
  }
  const legacyTables = await sequelize.query(
    "SELECT name FROM sqlite_master WHERE type='table'",
    { type: sequelize.QueryTypes.SELECT }
  );
  const legacyNames = legacyTables.map((row) => row.name);
  const legacyFeatureTables = ['Groups', 'Members', 'Expenses', 'ExpenseShares', 'Budgets', 'Settlements'];
  if (!legacyNames.includes('Sessions')) {
    for (const tableName of legacyFeatureTables) {
      if (legacyNames.includes(tableName)) {
        const suffix = new Date().toISOString().replace(/[:.]/g, '-');
        await sequelize.query(`ALTER TABLE "${tableName}" RENAME TO "Legacy_${tableName}_${suffix}"`);
      }
    }
  }
  await sequelize.sync();
  app.listen(PORT, () => {
    console.log(`SplitMate running at http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Unable to start SplitMate:', error);
    process.exit(1);
  });
}

module.exports = { app, start };
