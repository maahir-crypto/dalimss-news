import assert from "node:assert/strict";
import { pipelineBearerMatches, hasPipelineBearer } from "./pipelineBearer";

const secret = "a".repeat(20) + "B".repeat(20) + "0123456789";

assert.equal(pipelineBearerMatches("Bearer " + secret, secret), true);
assert.equal(pipelineBearerMatches("bearer " + secret, secret), true);
assert.equal(pipelineBearerMatches("Bearer " + secret + "x", secret), false);
assert.equal(pipelineBearerMatches("Bearer " + secret.slice(1), secret), false);
assert.equal(pipelineBearerMatches("Bearer wrong", secret), false);
assert.equal(pipelineBearerMatches(secret, secret), false);
assert.equal(pipelineBearerMatches("Basic " + secret, secret), false);
assert.equal(pipelineBearerMatches(undefined, secret), false);
assert.equal(pipelineBearerMatches(["Bearer " + secret], secret), false);
assert.equal(pipelineBearerMatches("Bearer ", secret), false);

// Disabled when the secret is unset, empty or shorter than 32 characters.
assert.equal(pipelineBearerMatches("Bearer undefined", undefined), false);
assert.equal(pipelineBearerMatches("Bearer ", ""), false);
const short = "s".repeat(31);
assert.equal(pipelineBearerMatches("Bearer " + short, short), false);
const exact = "s".repeat(32);
assert.equal(pipelineBearerMatches("Bearer " + exact, exact), true);

const saved = process.env.PIPELINE_SECRET;
process.env.PIPELINE_SECRET = secret;
assert.equal(hasPipelineBearer({ headers: { authorization: "Bearer " + secret } }), true);
assert.equal(hasPipelineBearer({ headers: {} }), false);
delete process.env.PIPELINE_SECRET;
assert.equal(hasPipelineBearer({ headers: { authorization: "Bearer " + secret } }), false);
if (saved !== undefined) process.env.PIPELINE_SECRET = saved;

console.log("pipelineBearer tests passed");
