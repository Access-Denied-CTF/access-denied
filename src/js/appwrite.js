// appwrite client setup - our gateway to the backend
import { Client, Account, Functions, Teams } from 'appwrite';

const client = new Client()
    .setEndpoint('https://backend.access.denied.online/v1')
    .setProject('access-denied-competition');

const account = new Account(client);
const functions = new Functions(client);

// poll interval for async function execution
const POLL_INTERVAL = 1500;
const MAX_POLLS = 40; // 60s max wait

// helper to call appwrite functions synchronously
export async function callFunction(functionId, data = {}) {
    const execution = await functions.createExecution(
        functionId,
        JSON.stringify(data),
        false // strictly false (sync) to get the responseBody back
    );

    if (execution.status === 'completed') {
        if (execution.responseBody) {
            return JSON.parse(execution.responseBody);
        }
        return { ok: true };
    }

    if (execution.status === 'failed') {
        // try to parse the error from stderr if available
        let errMsg = 'Function execution failed';
        if (execution.responseBody && execution.responseBody.includes('message')) {
            try {
                errMsg = JSON.parse(execution.responseBody).message || errMsg;
            } catch { }
        }
        throw new Error(errMsg);
    }

    throw new Error(`Unexpected execution status: ${execution.status}`);
}

const teams = new Teams(client);

export { client, account, teams };
