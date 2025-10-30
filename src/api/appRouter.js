import express from 'express';
import * as controllers from '../api/v1/index.js'
import { attachUUID } from '../utils/attachUUID.js';


export class AppRouter {
    static instance = null;


    // Singleton Pattern to have only one instance of AppRouter
    static getInstance() {
        if (!AppRouter.instance) {
            AppRouter.instance = express.Router();
        }
        return AppRouter.instance;
    }

    // Set API Routes for routes returned in calling static class.Routes() 
    static setRoutes(controllerClass) {
        const router = AppRouter.getInstance();
        const routes = controllerClass.routes();

        for (const { method, path, handler } of routes) {
            router[method](path, attachUUID, handler);
            Logger.debug(`[${method.toUpperCase()}] ${path}`)
        }
        return router;
    }
    
    // Fetch all Controllers and set routes one by one
    static setAllRouters() {
        const controllerClasses = Object.values(controllers);
        for (const controllerClass of controllerClasses) {

            AppRouter.setRoutes(controllerClass);

            return AppRouter.getInstance();
        }
    }

    static logRegisteredRoutes() {
        const instance = AppRouter.getInstance();
        const stack = instance.stack;

        Logger.debug('Registered Routes:');
        for (const layer of stack) {
            if (layer.route) {
                const methods = Object.keys(layer.route.methods)
                    .map(m => m.toUpperCase())
                    .join(', ');
                Logger.debug(`${methods.padEnd(6)} ${layer.route.path}`);
            }
        }
    }
}
