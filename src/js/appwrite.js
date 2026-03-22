// appwrite client setup
import { Client, Account, Functions, Teams } from 'appwrite';
import { PHASE_PUBLICATION } from './competition-config.js';

const client = new Client()
    .setEndpoint('https://backend.access.denied.online/v1')
    .setProject('access-denied-competition');

const account = new Account(client);
const functions = new Functions(client);
const teams = new Teams(client);

// prevents duplicate simultaneous calls to the same function
const inflight = new Map();

// blocks unpublished phase functions from the public frontend
function assertPublishedPhase(functionId) {
    const match = /^([1-4])-/u.exec(functionId);
    if (!match) return;

    const phaseNum = Number.parseInt(match[1], 10);
    const publication = PHASE_PUBLICATION[phaseNum];

    if (publication && publication.isPublished === false) {
        throw new Error(publication.unavailableMessage || `Phase ${phaseNum} is not published on the site yet.`);
    }
}

// calls an appwrite function synchronously, deduplicates in-flight requests
export async function callFunction(functionId, data = {}) {
    assertPublishedPhase(functionId);

    const key = functionId + ':' + JSON.stringify(data);
    if (inflight.has(key)) return inflight.get(key);

    const promise = (async () => {
        const execution = await functions.createExecution(
            functionId,
            JSON.stringify(data),
            false
        );

        if (execution.status === 'completed') {
            if (execution.responseBody) {
                return JSON.parse(execution.responseBody);
            }
            return { ok: true };
        }

        if (execution.status === 'failed') {
            let errMsg = 'Function execution failed';
            if (execution.responseBody && execution.responseBody.includes('message')) {
                try {
                    errMsg = JSON.parse(execution.responseBody).message || errMsg;
                } catch { }
            }
            throw new Error(errMsg);
        }

        throw new Error(`Unexpected execution status: ${execution.status}`);
    })();

    inflight.set(key, promise);
    try {
        return await promise;
    } finally {
        inflight.delete(key);
    }
}

export { client, account, teams };
