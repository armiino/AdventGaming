import { randomUUID } from 'node:crypto';
import { stations } from '../web/content/stations.js';
import { games } from '../web/content/games.js';
import { mapLayout } from '../web/content/map.js';
import { hardware } from '../web/content/hardware.js';
import { validateConfiguration } from '../web/src/domain/configuration.js';
import { createControllerService } from './application/controller-service.mjs';

/** Composition root: validate the project configuration and connect concrete dependencies. */
export function createSimulator() {
  validateConfiguration(stations, games, mapLayout, hardware);
  return createControllerService({
    stations: structuredClone(stations),
    hardware: structuredClone(hardware),
    createSessionId: randomUUID,
  });
}
