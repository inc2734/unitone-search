import {
	InnerBlocks,
	InspectorControls,
	useBlockProps,
	useInnerBlocksProps,
	store as blockEditorStore,
} from '@wordpress/block-editor';

import { store as coreStore } from '@wordpress/core-data';
import { Notice, PanelBody, SelectControl } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

export default function ( { attributes, setAttributes, clientId } ) {
	const { relatedPostType } = attributes;

	const hasInnerBlocks = useSelect(
		( select ) =>
			!! select( blockEditorStore ).getBlock( clientId )?.innerBlocks
				?.length,
		[ clientId ]
	);

	const postTypes = useSelect(
		( select ) => select( coreStore ).getPostTypes( { per_page: -1 } ),
		[]
	);
	const searchablePostTypes = ( postTypes || [] ).filter(
		( type ) =>
			type.viewable &&
			! type.hierarchical &&
			'media' !== type.rest_base &&
			( 'post' === type.slug || type.has_archive )
	);
	const selectedPostType = postTypes?.find(
		( type ) => type.slug === relatedPostType
	);
	const selectedPostTypeHasNoArchive =
		selectedPostType &&
		'post' !== selectedPostType.slug &&
		! selectedPostType.has_archive;

	const blockProps = useBlockProps( {
		className: 'unitone-search-search-box',
	} );

	const innerBlocksProps = useInnerBlocksProps(
		{
			className: 'unitone-search-search-box__content',
		},
		{
			renderAppender: hasInnerBlocks
				? InnerBlocks.DefaultBlockAppender
				: InnerBlocks.ButtonBlockAppender,
		}
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Settings' ) }>
					<SelectControl
						__nextHasNoMarginBottom
						label={ __(
							'Post Types to Search For',
							'unitone-search'
						) }
						value={ relatedPostType || '' }
						onChange={ ( newAttribute ) => {
							setAttributes( {
								relatedPostType: newAttribute,
							} );
						} }
						options={ [
							{
								label: '',
								value: '',
							},
							...searchablePostTypes.map( ( postType ) => ( {
								label: postType.name,
								value: postType.slug,
							} ) ),
						] }
					/>
					{ selectedPostTypeHasNoArchive && (
						<Notice status="warning" isDismissible={ false }>
							{ __(
								'The selected post type does not have an archive. Select a different post type.',
								'unitone-search'
							) }
						</Notice>
					) }
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				<div { ...innerBlocksProps } />

				<div className="unitone-search-search-box__action">
					<button
						className="unitone-search-search-box__clear"
						type="button"
					>
						{ __( 'Clear Filter', 'unitone-search' ) }
					</button>

					<button
						className="wp-element-button unitone-search-search-box__submit"
						type="button"
					>
						{ __( 'Apply Filter', 'unitone-search' ) }
					</button>
				</div>
			</div>
		</>
	);
}
