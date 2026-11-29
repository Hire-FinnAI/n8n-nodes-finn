'use strict';

// White label: nothing a workflow builder reads (node and credential names, descriptions, hints, icons) names a
// product. The internal names (finn, finnTrigger, finnApi) stay, so saved workflows and credentials keep working.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { Finn } = require('../dist/nodes/Finn/Finn.node');
const { FinnTrigger } = require('../dist/nodes/FinnTrigger/FinnTrigger.node');
const { FinnApi } = require('../dist/credentials/FinnApi.credentials');

const BRAND = /\b(finn|agnb|hirefinn)\b/i;
const VISIBLE = new Set(['displayName', 'description', 'hint', 'placeholder', 'subtitle', 'action', 'name']);

function visibleStrings(node, at, out = []) {
	if (Array.isArray(node)) node.forEach((v, i) => visibleStrings(v, `${at}[${i}]`, out));
	else if (node && typeof node === 'object') {
		for (const [k, v] of Object.entries(node)) {
			if (typeof v === 'string' && VISIBLE.has(k)) out.push([`${at}.${k}`, v]);
			else visibleStrings(v, `${at}.${k}`, out);
		}
	}
	return out;
}

test('node, trigger and credential text names no product', () => {
	const strings = [
		...visibleStrings(new Finn().description, 'Finn'),
		...visibleStrings(new FinnTrigger().description, 'FinnTrigger'),
		...visibleStrings({ displayName: new FinnApi().displayName, properties: new FinnApi().properties }, 'FinnApi'),
	];
	// Internal names and option values are identifiers, not text: only `name` keys whose value has a space or
	// a capital (display text such as defaults.name) are checked.
	const hits = strings.filter(([k, v]) => (!k.endsWith('.name') || /[A-Z ]/.test(v)) && BRAND.test(v));
	assert.deepEqual(hits, []);
});

test('internal names are unchanged so saved workflows keep working', () => {
	assert.equal(new Finn().description.name, 'finn');
	assert.equal(new FinnTrigger().description.name, 'finnTrigger');
	assert.equal(new FinnApi().name, 'finnApi');
	assert.equal(new Finn().description.displayName, 'Workspace');
	assert.equal(new FinnTrigger().description.displayName, 'Workspace Trigger');
	assert.equal(new FinnApi().displayName, 'Workspace API');
});

test('icons carry no brand text', () => {
	for (const rel of ['dist/nodes/Finn/finn.svg', 'dist/nodes/FinnTrigger/finn.svg', 'dist/credentials/finn.svg']) {
		assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '..', rel), 'utf8'), BRAND, rel);
	}
});
