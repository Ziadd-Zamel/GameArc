// Runs inside the Production API container (its R2 keys never leave it). `keys` is put in front by catalogue.sh.
// Copies dev/<key> to <key> for the pictures the catalogue uses. Never overwrites, never deletes.
const { S3Client, HeadObjectCommand, CopyObjectCommand } = require('@aws-sdk/client-s3');
const { R2_BUCKET: Bucket, R2_KEY_PREFIX, R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
if (R2_KEY_PREFIX) throw Error('This is not Production: it has an image folder of its own');
const s3 = new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  maxAttempts: 5,
  credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
});
const etag = (Key) =>
  s3.send(new HeadObjectCommand({ Bucket, Key })).then(
    (r) => r.ETag,
    (e) => {
      if (e.$metadata?.httpStatusCode === 404) return null;
      throw e;
    },
  );
const each = (list, fn) => {
  const queue = [...list];
  return Promise.all(Array.from({ length: 16 }, async () => { while (queue.length) await fn(queue.pop()); }));
};
(async () => {
  const todo = [], conflict = [], missing = [];
  await each(keys, async (key) => {
    const [live, dev] = await Promise.all([etag(key), etag(`dev/${key}`)]);
    if (live) { if (dev && dev !== live) conflict.push(key); }
    else if (dev) todo.push([key, dev]);
    else missing.push(key);
  });
  console.log(`pictures ${keys.length}, already on Production ${keys.length - todo.length - missing.length}, to copy ${todo.length}`);
  if (conflict.length || missing.length)
    throw Error(`different on Production: ${conflict.join(' ') || 'none'}; not found: ${missing.join(' ') || 'none'}`);
  if (mode !== 'copy') return;
  await each(todo, async ([key, tag]) => {
    await s3.send(new CopyObjectCommand({ Bucket, Key: key, CopySource: `${Bucket}/dev/${key}`, CopySourceIfMatch: tag, MetadataDirective: 'COPY' }));
    if ((await etag(key)) !== tag) throw Error(`bad copy ${key}`);
  });
  console.log(`copied and checked ${todo.length}`);
})().catch((e) => { console.error(`STOP: ${e.message}`); process.exit(1); });
