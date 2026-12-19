const { createApp } = require('./app');
const { createDatabase } = require('./database/database');

const db = createDatabase();
const app = createApp(db);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});