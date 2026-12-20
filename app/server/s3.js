// Amazon S3: the recipe files and the cooking video. The bucket is private;
// the browser only ever gets short-lived presigned links.
import { createReadStream } from 'node:fs';
import { S3Client, GetObjectCommand, PutObjectCommand, HeadBucketCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { config } from './config.js';

const s3 = new S3Client({ region: config.region });

export async function getJson(key) {
  try {
    const out = await s3.send(new GetObjectCommand({ Bucket: config.bucket, Key: key }));
    return JSON.parse(await out.Body.transformToString());
  } catch (err) {
    if (err.name === 'NoSuchKey') return null;
    throw err;
  }
}

export async function listRecipes() {
  const out = await s3.send(new ListObjectsV2Command({ Bucket: config.bucket, Prefix: 'recipes/', Delimiter: '/' }));
  const ids = (out.CommonPrefixes ?? []).map((p) => p.Prefix.split('/')[1]).filter(Boolean);
  const recipes = await Promise.all(ids.map((id) => getJson(`recipes/${id}/recipe.json`)));
  return recipes
    .filter(Boolean)
    .map((r) => ({ id: r.id, title: r.title, status: r.status, createdAt: r.createdAt, cardCount: r.cards?.length ?? 0 }))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

export async function uploadFile(key, path, contentType) {
  await new Upload({
    client: s3,
    params: { Bucket: config.bucket, Key: key, Body: createReadStream(path), ContentType: contentType },
  }).done();
}

export function playbackLink(key) {
  return getSignedUrl(s3, new GetObjectCommand({ Bucket: config.bucket, Key: key }), { expiresIn: config.linkSeconds });
}

export async function putJson(key, value) {
  await s3.send(new PutObjectCommand({
    Bucket: config.bucket, Key: key, Body: JSON.stringify(value, null, 2), ContentType: 'application/json',
  }));
}

// Cheap reachability check for /health: can this server see the bucket?
export async function bucketReachable() {
  await s3.send(new HeadBucketCommand({ Bucket: config.bucket }));
  return true;
}
