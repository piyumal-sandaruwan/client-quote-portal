import express from 'express';
import { createApp } from './server/src/app.js';

const application = express();
application.use(createApp({ connectDatabasePerRequest: true }));

export default application;
