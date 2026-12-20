import assert from 'node:assert/strict';
import test from 'node:test';
import { inspectJwtTimeClaims } from '../lib/jwt-time-claims.ts';
import { runTool } from '../lib/transformers.ts';

test('JWT expiry excludes its exact boundary while nbf includes it', () => {
  const rows = inspectJwtTimeClaims({ exp: 1767225600, nbf: 1767225600, iat: 1767225599 }, 1767225600);
  assert.equal(rows[0].result, 'Expiry has passed');
  assert.equal(rows[1].result, 'Not-before time has passed');
  assert.equal(rows[2].result, 'Issued-at time has passed');
  assert.equal(rows[0].iso, '2026-01-01T00:00:00.000Z');
  assert.equal(inspectJwtTimeClaims({ exp: 1767225600 }, 1767225599)[0].result, 'Expiry is in the future');
  assert.equal(inspectJwtTimeClaims({ nbf: 1767225600, iat: 1767225600 }, 1767225599)[1].result, 'Not-before is in the future');
  assert.equal(inspectJwtTimeClaims({ iat: 1767225600 }, 1767225599)[2].result, 'Issued-at is in the future');
});

test('NumericDate supports zero, negative and fractional seconds without unit guessing', () => {
  const rows = inspectJwtTimeClaims({ exp: 0, nbf: -1, iat: 0.5 }, 0.25);
  assert.equal(rows[0].iso, '1970-01-01T00:00:00.000Z');
  assert.equal(rows[1].iso, '1969-12-31T23:59:59.000Z');
  assert.equal(rows[2].iso, '1970-01-01T00:00:00.500Z');
  assert.equal(rows[2].result, 'Issued-at is in the future');
});

test('missing claims, malformed types and unsupported dates remain distinct', () => {
  assert.equal(inspectJwtTimeClaims({}, 0)[0].result, 'No time claim supplied');
  for (const value of ['1767225600', null, true, {}, [], NaN, Infinity]) {
    assert.equal(inspectJwtTimeClaims({ exp: value }, 0)[0].result, 'Expected a finite number of seconds');
  }
  const outside = inspectJwtTimeClaims({ exp: 1e20 }, 0)[0];
  assert.equal(outside.result, 'Outside the supported date display range');
  assert.equal(outside.iso, null);
  assert.ok(inspectJwtTimeClaims(Object.create({ exp: 0 }), 1).every(row => row.iso === null));
});

test('decoding rejects encrypted JWE and malformed compact structures', async () => {
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  const header = encode({ alg: 'none', typ: 'JWT' });
  const payload = encode({ sub: 'synthetic-user', exp: 1767225600 });
  const decoded = JSON.parse(await runTool('jwt-decoder', `${header}.${payload}.`));
  assert.equal(decoded.payload.exp, 1767225600);
  assert.equal(decoded.signature, '');
  await assert.rejects(runTool('jwt-decoder', 'a.b.c.d.e'), /cannot decrypt/);
  await assert.rejects(runTool('jwt-decoder', `${header}.${payload}`), /three-part JWT/);
  await assert.rejects(runTool('jwt-decoder', `${header}.${payload}.a.b`), /three-part JWT/);
  await assert.rejects(runTool('jwt-decoder', `${encode([])}.${payload}.`), /JSON objects/);
  await assert.rejects(runTool('jwt-decoder', `${header}.${encode(null)}.`), /JSON objects/);
});

test('single Bearer headers decode like a bare synthetic JWT and reject extra lines', async () => {
  const token = 'e30.eyJleHAiOjEyM30.test';
  const bare = await runTool('jwt-decoder', token);
  for (const prefix of ['Bearer ', 'authorization: BEARER ', 'Authorization:\tBearer  ']) {
    assert.equal(await runTool('jwt-decoder', prefix + token), bare);
  }
  await assert.rejects(runTool('jwt-decoder', 'Bearer ' + token + '\nOther: value'), /single line/);
  await assert.rejects(runTool('jwt-decoder', 'Bearer opaque'), /three-part/);
});

test('expiry difference is measured at check time including sub-second boundaries', async () => {
  const { describeExpiry } = await import('../lib/jwt-time-claims.ts');
  assert.equal(describeExpiry(200, 200), 'Expired at check time');
  assert.equal(describeExpiry(200, 200.7), 'Expired under 1s ago');
  assert.equal(describeExpiry(90202, 141), '1d 1h 1m 1s until expiry');
  assert.equal(describeExpiry(100, 3700), 'Expired 1h ago');
});
