import dns from 'node:dns';
import mongoose from 'mongoose';

// Fix querySrv ECONNREFUSED in environments where local/ISP DNS fails to resolve SRV records
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Ignore in environments where setting DNS servers is restricted
}

/**
 * Resolves mongodb+srv:// URIs to standard replica-set URIs using Google/Cloudflare DNS.
 * This completely prevents "querySrv ECONNREFUSED" caused by local ISP/router DNS servers.
 */
async function resolveMongoUri(uri: string): Promise<string> {
  if (!uri.startsWith('mongodb+srv://')) {
    return uri;
  }

  try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    const match = uri.match(/^mongodb\+srv:\/\/([^:]+:[^@]+@)?([^\/\?]+)(\/?[^\?]*)(\?.*)?$/);
    if (!match) return uri;

    const [, auth = '', host, db = '', query = ''] = match;
    const srvRecords = await dns.promises.resolveSrv(`_mongodb._tcp.${host}`);
    if (!srvRecords || srvRecords.length === 0) return uri;

    const hostList = srvRecords.map((r) => `${r.name}:${r.port}`).join(',');

    let txtQuery = '';
    try {
      const txtRecords = await dns.promises.resolveTxt(host);
      if (txtRecords && txtRecords[0]) {
        txtQuery = txtRecords[0].join('');
      }
    } catch {
      // Ignore TXT lookup failures
    }

    const urlParams = new URLSearchParams(query.startsWith('?') ? query.slice(1) : query);
    if (txtQuery) {
      const txtParams = new URLSearchParams(txtQuery);
      txtParams.forEach((val, key) => {
        if (!urlParams.has(key)) urlParams.set(key, val);
      });
    }
    if (!urlParams.has('ssl') && !urlParams.has('tls')) {
      urlParams.set('ssl', 'true');
    }

    return `mongodb://${auth}${hostList}${db}?${urlParams.toString()}`;
  } catch (err) {
    console.warn('⚠️ Could not pre-resolve SRV via public DNS, using original URI:', err);
    return uri;
  }
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache;
}

const cached: MongooseCache = global.mongooseCache ?? { conn: null, promise: null };
global.mongooseCache = cached;

export async function connectDB(): Promise<typeof mongoose | null> {
  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    console.warn('⚠️ MONGODB_URI environment variable is not defined.');
    return null;
  }

  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = (async () => {
      const connectionUri = await resolveMongoUri(MONGODB_URI);
      return mongoose.connect(connectionUri, {
        bufferCommands: false,
        maxPoolSize: 10,
      });
    })();
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    cached.promise = null;
    console.error('❌ Mongoose connection failed:', err);
    throw err;
  }
}
