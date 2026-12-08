'use strict';

// White label: nothing a workflow builder reads (node and credential names, descriptions, hints, icons) names a
// product. The internal names (agnb, agnbTrigger, agnbApi) stay, so saved workflows and credentials keep working.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { Agnb } = require('../dist/nodes/Agnb/Agnb.node');
const { AgnbTrigger } = require('../dist/nodes/AgnbTrigger/AgnbTrigger.node');
const { AgnbApi } = require('../dist/credentials/AgnbApi.credentials');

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
		...visibleStrings(new Agnb().description, 'Agnb'),
		...visibleStrings(new AgnbTrigger().description, 'AgnbTrigger'),
		...visibleStrings({ displayName: new AgnbApi().displayName, properties: new AgnbApi().properties }, 'AgnbApi'),
	];
	// Internal names and option values are identifiers, not text: only `name` keys whose value has a space or
	// a capital (display text such as defaults.name) are checked.
	const hits = strings.filter(([k, v]) => (!k.endsWith('.name') || /[A-Z ]/.test(v)) && BRAND.test(v));
	assert.deepEqual(hits, []);
});

test('internal names are unchanged so saved workflows keep working', () => {
	assert.equal(new Agnb().description.name, 'agnb');
	assert.equal(new AgnbTrigger().description.name, 'agnbTrigger');
	assert.equal(new AgnbApi().name, 'agnbApi');
	assert.equal(new Agnb().description.displayName, 'Workspace');
	assert.equal(new AgnbTrigger().description.displayName, 'Workspace Trigger');
	assert.equal(new AgnbApi().displayName, 'Workspace API');
});

test('icons carry no brand text', () => {
	for (const rel of ['dist/nodes/Agnb/agnb.svg', 'dist/nodes/AgnbTrigger/agnb.svg', 'dist/credentials/agnb.svg']) {
		assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '..', rel), 'utf8'), BRAND, rel);
	}
});
