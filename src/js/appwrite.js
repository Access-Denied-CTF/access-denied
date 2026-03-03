// appwrite client setup - our gateway to the backend
import { Client, Account, Functions } from 'appwrite';

const client = new Client()
    .setEndpoint('https://fra.cloud.appwrite.io/v1')
    .setProject('access-denied-competition');

const account = new Account(client);
const functions = new Functions(client);

// poll interval for async function execution
const POLL_INTERVAL = 1500;
const MAX_POLLS = 40; // 60s max wait

// helper to call appwrite functions using async execution + polling
// avoids the 30s sync timeout that kills slow functions
export async function callFunction(functionId, data = {}) {
    // fire the function asynchronously
    const execution = await functions.createExecution(
        functionId,
        JSON.stringify(data),
        true  // async - wont block, returns immediately
    );

    // poll until done
    return pollExecution(functionId, execution.$id);
}

async function pollExecution(functionId, executionId) {
    for (let i = 0; i < MAX_POLLS; i++) {
        const result = await functions.getExecution(functionId, executionId);

        if (result.status === 'completed') {
            if (result.responseBody) {
                return JSON.parse(result.responseBody);
            }
            throw new Error('Function returned no response');
        }

        if (result.status === 'failed') {
            throw new Error('Function execution failed');
        }

        // still running, wait before next check
        await new Promise(r => setTimeout(r, POLL_INTERVAL));
    }

    throw new Error('Function timed out');
}

export { client, account };
