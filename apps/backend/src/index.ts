import { createApp } from "./app";
import { productionDeps } from "./production-deps";

export default createApp(productionDeps(process.env));
