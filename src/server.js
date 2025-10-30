import bodyParser from 'body-parser';
import express from 'express';
import { ConfigLoader } from './config/configLoader.js';
import { AppRouter } from "./api/appRouter.js";

export class App {
    express;
    basePaths;

    constructor() {
        this.express = express();
        this.contentType();
        this.middlewares();
        this.healthRoute();
        this.loadConfig();
        this.routes();
        this.errorHandler();
    }

    contentType() {
        this.express.use((req, res, next) => {

            if (!req.headers['content-type']) {
                req.headers['content-type'] = 'application/json'
            }
            next();
        });
    }

    middlewares() {
        this.express.use(bodyParser.json());
        this.express.use(bodyParser.urlencoded({ extended: false }));
    }
    routes() {
        const mainRouter = AppRouter.setAllRouters()
        // AppRouter.logRegisteredRoutes();
        this.express.use("/",mainRouter);
    }
    healthRoute() {
        this.express.get('/health', (req, res) => {
            res.status(200).json({
                status: 'ok',
                timestamp: new Date().toISOString()
            })
        })
    }

    loadConfig() {
        ConfigLoader.load();
    }

    errorHandler() {

        this.express.use((err, req, res, next) => {

            const status = err.status || err.statusCode || 500;
            const message = err.message || "Internal Server Error";

            console.error(err);

            res.status(status).json({
                error: message
            })
        })
    }

    start(port = process.env.PORT || 3000) {

        try {
            return this.express.listen(Number(port), () => {
                
                Logger.info(`Server Listening on port ${port}`)

            })
        } catch (error) {
            Logger.error(error)
        }

    }
}
