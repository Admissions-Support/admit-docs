// Direct database access, for the few things Admit's API can't do: giving a brand-new
// organisation its first role and Admin invite, and wiping the demo organisation clean.
// Every write goes through `demoOrganisationId`, which refuses any organisation but the demo one.
import { MongoClient, ObjectId } from 'mongodb';
import { DEMO, DEV } from '../config.mjs';
import { ssm } from './secrets.mjs';

export { ObjectId };

export async function withDevDatabase(fn) {
  const client = await MongoClient.connect(await ssm(DEV.ssm.mongo));
  try {
    const db = client.db();
    if (db.databaseName !== 'admit-development') {
      throw new Error(`Expected dev's database (admit-development), got ${db.databaseName}`);
    }
    return await fn(db);
  } finally {
    await client.close();
  }
}

/** The demo organisation's id, after checking the record really is the demo council */
export async function demoOrganisationId(db) {
  const org = await db.collection('organisations').findOne({ subdomain: DEMO.subdomain });
  if (!org) throw new Error(`No organisation with subdomain ${DEMO.subdomain}: run the bootstrap first`);
  if (org.name !== DEMO.name || org.localAuthority !== DEMO.localAuthority) {
    throw new Error(`The ${DEMO.subdomain} organisation isn't the demo council (name "${org.name}"): refusing to touch it`);
  }
  return org._id;
}
