import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';

const source = await readFile(
	new URL( '../../src/blocks/search-box/view.js', import.meta.url ),
	'utf8'
);

const formMarkup = ( id ) => `
	<form id="${ id }" class="unitone-search-search-box">
		<select name="category"><option value="">All</option><option value="news" selected>News</option></select>
		<input type="checkbox" name="tag[]" value="featured" checked>
		<input type="radio" name="kind" value="article" checked>
		<input name="s" value="keyword">
		<input type="date" name="start" value="2026-10-01">
		<input type="hidden" name="post_type" value="post">
		<input type="hidden" name="unitone-search" value="123">
		<input type="hidden" name="unitone-search-post-meta[price][compare]" value="&gt;=">
		<input type="hidden" name="unitone-search-post-meta[price][type]" value="numeric">
		<button type="button" class="unitone-search-search-box__clear">Clear Filter</button>
	</form>`;

async function initialize( markup, run ) {
	const dom = new JSDOM( markup, { runScripts: 'outside-only' } );
	const errors = [];
	dom.window.addEventListener( 'error', ( event ) => {
		errors.push( event.error );
	} );
	try {
		await new Promise( ( resolve ) => {
			dom.window.document.addEventListener( 'DOMContentLoaded', resolve, {
				once: true,
			} );
		} );
		dom.window.eval( source );
		dom.window.document.dispatchEvent(
			new dom.window.Event( 'DOMContentLoaded' )
		);
		run( dom.window.document );
		assert.deepEqual( errors, [] );
	} finally {
		dom.window.close();
	}
}

test( 'clears filters while preserving hidden search settings', async () => {
	await initialize( formMarkup( 'first' ), ( document ) => {
		const form = document.querySelector( '#first' );
		form.querySelector( 'button' ).click();
		assert.equal( form.elements.category.value, '' );
		assert.equal( form.elements[ 'tag[]' ].checked, false );
		assert.equal( form.elements.kind.checked, false );
		assert.equal( form.elements.s.value, '' );
		assert.equal( form.elements.start.value, '' );
		assert.equal( form.elements.post_type.value, 'post' );
		assert.equal( form.elements[ 'unitone-search' ].value, '123' );
		assert.equal(
			form.elements[ 'unitone-search-post-meta[price][compare]' ].value,
			'>='
		);
		assert.equal(
			form.elements[ 'unitone-search-post-meta[price][type]' ].value,
			'numeric'
		);
	} );
} );

test( 'clears only the selected form when multiple forms are present', async () => {
	await initialize(
		formMarkup( 'first' ) + formMarkup( 'second' ),
		( document ) => {
			document.querySelector( '#first button' ).click();
			const otherForm = document.querySelector( '#second' );
			assert.equal( otherForm.elements.category.value, 'news' );
			assert.equal( otherForm.elements[ 'tag[]' ].checked, true );
			assert.equal( otherForm.elements.kind.checked, true );
			assert.equal( otherForm.elements.s.value, 'keyword' );
		}
	);
} );

test( 'handles pages without a search form or a clear button', async () => {
	for ( const markup of [
		'',
		'<form class="unitone-search-search-box"></form>',
	] ) {
		await initialize( markup, ( document ) => {
			assert.equal(
				document.querySelector( '.unitone-search-search-box__clear' ),
				null
			);
		} );
	}
} );
