import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const source = await readFile(
	new URL(
		'../../src/blocks/custom-field-search/helper.js',
		import.meta.url
	),
	'utf8'
);
const { optionsToJsonArray } = await import(
	`data:text/javascript;base64,${ Buffer.from( source ).toString( 'base64' ) }`
);

test( 'converts plain options and JSON value-label pairs with LF or CRLF', () => {
	for ( const newline of [ '\n', '\r\n' ] ) {
		assert.deepEqual(
			optionsToJsonArray(
				[ 'Plain', '"red": "Red"', '日本語' ].join( newline )
			),
			[
				{ value: 'Plain', label: 'Plain' },
				{ value: 'red', label: 'Red' },
				{ value: '日本語', label: '日本語' },
			]
		);
	}
} );

test( 'keeps the first label when option values are duplicated', () => {
	assert.deepEqual(
		optionsToJsonArray( '"red": "First"\n"red": "Second"\nblue\nblue' ),
		[
			{ value: 'red', label: 'First' },
			{ value: 'blue', label: 'blue' },
		]
	);
} );

test( 'preserves zero and false labels while omitting blank lines and null labels', () => {
	assert.deepEqual(
		optionsToJsonArray( '\n"zero": 0\n"false": false\n"null": null' ),
		[
			{ value: 'zero', label: 0 },
			{ value: 'false', label: false },
		]
	);
	assert.deepEqual( optionsToJsonArray( '"": ""' ), [
		{ value: '', label: '' },
	] );
} );

test( 'treats malformed JSON as a literal option', () => {
	const text = '"unfinished":';
	assert.deepEqual( optionsToJsonArray( text ), [
		{ value: text, label: text },
	] );
} );
