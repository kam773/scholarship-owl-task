import {createApp} from "./app";
import {AppDatabase} from "./db/AppDatabase";
import {seedIfEmpty} from "./db/seed";

const PORT = 3100;
const db = AppDatabase.getInstance();

seedIfEmpty(db);

const app = createApp(db);

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
