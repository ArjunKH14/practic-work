import { App } from "./server.js";

const PORT = process.env.NODE_PORT || 3000;
const app = new App();
app.start(PORT);