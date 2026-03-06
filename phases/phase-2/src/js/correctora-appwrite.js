// appwrite client setup for the phase-2 correctora portal
import { Client, Account } from 'appwrite';

const client = new Client()
    .setEndpoint('https://backend.access.denied.online/v1')
    .setProject('access-denied-competition');

const account = new Account(client);

export { client, account };
