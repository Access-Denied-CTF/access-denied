// appwrite client setup for the phase-1 forum
import { Client, Account, Databases } from 'appwrite';

const client = new Client()
    .setEndpoint('https://backend.access.denied.online/v1')
    .setProject('access-denied-competition');

const account = new Account(client);
const databases = new Databases(client);

export { client, account, databases };
