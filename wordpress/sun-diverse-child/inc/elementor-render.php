<?php
/**
 * Render an Elementor-built page in the redesign's style from its own stored
 * content (_elementor_data).
 *
 * Used for the pages that have no hand-built redesign template: the ~2,270
 * Page Generator Pro location pages, /waterproofing-johannesburg/,
 * /our-services/ and similar. Each page keeps its own text, headings, inline
 * links, images and image alt text, in the same order; only the markup and
 * styling change. The page's first heading becomes its H1 (before, these
 * pages had no H1).
 *
 * Widgets this file does not know are rendered by Elementor itself, so no
 * content is ever dropped.
 *
 * @package SunDiverseChild
 */

defined( 'ABSPATH' ) || exit;

/**
 * The page's Elementor data, or null when it is not an Elementor page.
 *
 * @param int $post_id Post ID.
 * @return array|null
 */
function sdg_el_data( $post_id ) {
	if ( 'builder' !== get_post_meta( $post_id, '_elementor_edit_mode', true ) ) {
		return null;
	}
	$data = json_decode( (string) get_post_meta( $post_id, '_elementor_data', true ), true );
	return is_array( $data ) && $data ? $data : null;
}

/**
 * Find the first heading widget (depth first, in page order).
 *
 * @param array $elements Elements.
 * @return array|null The widget.
 */
function sdg_el_first_heading( $elements ) {
	foreach ( (array) $elements as $el ) {
		if ( 'widget' === ( $el['elType'] ?? '' ) && 'heading' === ( $el['widgetType'] ?? '' ) && '' !== trim( wp_strip_all_tags( $el['settings']['title'] ?? '' ) ) ) {
			return $el;
		}
		if ( ! empty( $el['elements'] ) ) {
			$found = sdg_el_first_heading( $el['elements'] );
			if ( $found ) {
				return $found;
			}
		}
	}
	return null;
}

/**
 * Does this element (or anything inside it) contain a widget?
 *
 * @param array $el Element.
 * @return bool
 */
function sdg_el_has_widgets( $el ) {
	if ( 'widget' === ( $el['elType'] ?? '' ) ) {
		return true;
	}
	foreach ( (array) ( $el['elements'] ?? array() ) as $child ) {
		if ( sdg_el_has_widgets( $child ) ) {
			return true;
		}
	}
	return false;
}

/**
 * List the widgets inside an element, in order.
 *
 * @param array $el Element.
 * @return array
 */
function sdg_el_widgets( $el ) {
	$out = array();
	foreach ( (array) ( $el['elements'] ?? array() ) as $child ) {
		if ( 'widget' === ( $child['elType'] ?? '' ) ) {
			$out[] = $child;
		} else {
			$out = array_merge( $out, sdg_el_widgets( $child ) );
		}
	}
	return $out;
}

/**
 * Background image URL set on an element, if any.
 *
 * @param array $el Element.
 * @return string
 */
function sdg_el_bg( $el ) {
	return (string) ( $el['settings']['background_image']['url'] ?? '' );
}

/**
 * Map an Elementor / ElementsKit icon to one of the theme's icons.
 *
 * @param mixed $icon Icon setting.
 * @return string Icon name.
 */
function sdg_el_icon_name( $icon ) {
	$value = is_array( $icon ) ? (string) ( $icon['value'] ?? '' ) : (string) $icon;
	$map   = array(
		'check'        => 'check',
		'invoice'      => 'file-lines',
		'cart'         => 'cart-shopping',
		'shopping'     => 'cart-shopping',
		'water'        => 'droplet',
		'tint'         => 'droplet',
		'team'         => 'user',
		'user'         => 'user',
		'paint'        => 'paint-roller',
		'brush'        => 'paint-roller',
		'palette'      => 'palette',
		'home'         => 'house',
		'house'        => 'house',
		'building'     => 'building',
		'phone'        => 'phone',
		'envelope'     => 'envelope',
		'mail'         => 'envelope',
		'map'          => 'location-dot',
		'location'     => 'location-dot',
		'clock'        => 'clock',
		'eye'          => 'eye',
		'layer'        => 'layer-group',
		'comment'      => 'comments',
		'truck'        => 'box',
		'box'          => 'box',
	);
	foreach ( $map as $needle => $name ) {
		if ( false !== stripos( $value, $needle ) ) {
			return $name;
		}
	}
	return 'check';
}

/**
 * Link markup attributes from an Elementor link setting.
 *
 * @param mixed $link Link setting.
 * @return string Empty when there is no usable link.
 */
function sdg_el_link_attrs( $link ) {
	$url = is_array( $link ) ? trim( (string) ( $link['url'] ?? '' ) ) : '';
	if ( '' === $url || '#' === $url ) {
		return '';
	}
	$attrs = ' href="' . esc_url( $url ) . '"';
	if ( ! empty( $link['is_external'] ) ) {
		$attrs .= ' target="_blank"';
	}
	$rel = array();
	if ( ! empty( $link['nofollow'] ) ) {
		$rel[] = 'nofollow';
	}
	if ( ! empty( $link['is_external'] ) ) {
		$rel[] = 'noopener';
	}
	if ( $rel ) {
		$attrs .= ' rel="' . esc_attr( implode( ' ', $rel ) ) . '"';
	}
	return $attrs;
}

/**
 * An image from an Elementor image setting, with its alt text.
 *
 * @param array  $image Image setting (id, url, alt).
 * @param string $size  Image size.
 * @return string
 */
function sdg_el_image_tag( $image, $size = 'large' ) {
	$id  = (int) ( $image['id'] ?? 0 );
	$alt = isset( $image['alt'] ) ? (string) $image['alt'] : '';
	if ( $id && wp_attachment_is_image( $id ) ) {
		$attr = array( 'loading' => 'lazy' );
		if ( '' !== $alt ) {
			$attr['alt'] = $alt;
		}
		return wp_get_attachment_image( $id, $size, false, $attr );
	}
	$url = (string) ( $image['url'] ?? '' );
	if ( '' === $url ) {
		return '';
	}
	return '<img src="' . esc_url( $url ) . '" alt="' . esc_attr( $alt ) . '" loading="lazy">';
}

/**
 * Text-editor HTML as Elementor outputs it (shortcodes, paragraphs).
 *
 * @param string $html HTML.
 * @return string
 */
function sdg_el_rich_text( $html ) {
	// One H1 per page (the hero): headings inside text blocks step down to H2.
	$html = preg_replace( '#<(/?)h1(\s|>)#i', '<$1h2$2', (string) $html );
	return wpautop( do_shortcode( wp_kses_post( $html ) ) );
}

/**
 * Render one widget.
 *
 * @param array $w       Widget.
 * @param int   $post_id Post ID (for the Elementor fallback).
 * @param array $skip    Element IDs already rendered elsewhere (the H1).
 * @return string
 */
function sdg_el_widget( $w, $post_id, $skip ) {
	$s    = (array) ( $w['settings'] ?? array() );
	$type = (string) ( $w['widgetType'] ?? '' );
	if ( in_array( $w['id'] ?? '', $skip, true ) ) {
		return '';
	}

	switch ( $type ) {
		case 'heading':
			$title = trim( (string) ( $s['title'] ?? '' ) );
			if ( '' === $title ) {
				return '';
			}
			$tag  = in_array( $s['header_size'] ?? '', array( 'h2', 'h3', 'h4', 'h5', 'h6' ), true ) ? $s['header_size'] : 'h2';
			$tag  = 'h1' === ( $s['header_size'] ?? '' ) ? 'h2' : $tag; // The page has one H1, in the hero.
			$text = wp_kses( $title, array( 'br' => array(), 'strong' => array(), 'em' => array(), 'span' => array() ) );
			$link = sdg_el_link_attrs( $s['link'] ?? null );
			if ( $link ) {
				$text = '<a' . $link . '>' . $text . '</a>';
			}
			return sprintf( '<%1$s class="sdg-el-heading">%2$s</%1$s>', $tag, $text );

		case 'text-editor':
			$html = trim( (string) ( $s['editor'] ?? '' ) );
			return '' === $html ? '' : '<div class="sdg-el-text">' . sdg_el_rich_text( $html ) . '</div>';

		case 'image':
			$img = sdg_el_image_tag( (array) ( $s['image'] ?? array() ) );
			if ( '' === $img ) {
				return '';
			}
			$link = sdg_el_link_attrs( $s['link'] ?? null );
			if ( $link ) {
				$img = '<a' . $link . '>' . $img . '</a>';
			}
			$caption = ! empty( $s['caption'] ) ? '<figcaption>' . esc_html( $s['caption'] ) . '</figcaption>' : '';
			return '<figure class="sdg-el-image">' . $img . $caption . '</figure>';

		case 'elementskit-funfact':
		case 'counter':
			$number = (string) ( $s['ekit_funfact_number'] ?? $s['ending_number'] ?? '' );
			$suffix = (string) ( $s['ekit_funfact_suffix'] ?? $s['suffix'] ?? '+' );
			$label  = (string) ( $s['ekit_funfact_title_text'] ?? $s['title'] ?? '' );
			if ( '' === $number && '' === $label ) {
				return '';
			}
			return '<div class="sdg-el-stat"><strong>' . esc_html( $number . $suffix ) . '</strong><span>' . esc_html( $label ) . '</span></div>';

		case 'elementskit-icon-box':
		case 'icon-box':
			$title = (string) ( $s['ekit_icon_box_title_text'] ?? $s['title_text'] ?? '' );
			$desc  = (string) ( $s['ekit_icon_box_description_text'] ?? $s['description_text'] ?? '' );
			$icon  = sdg_el_icon_name( $s['ekit_icon_box_header_icons'] ?? $s['selected_icon'] ?? '' );
			$link  = sdg_el_link_attrs( $s['ekit_icon_box_btn_url'] ?? $s['link'] ?? null );
			$out   = '<article class="page-card sdg-el-card"><div class="feature-icon">' . sdg_icon( $icon ) . '</div>';
			if ( '' !== $title ) {
				$tag  = in_array( $s['title_size'] ?? '', array( 'h2', 'h3', 'h4', 'h5', 'h6' ), true ) ? $s['title_size'] : 'h3';
				$out .= sprintf( '<%1$s>%2$s</%1$s>', $tag, esc_html( $title ) );
			}
			if ( '' !== $desc ) {
				$out .= wpautop( wp_kses_post( $desc ) );
			}
			if ( $link ) {
				$btn  = trim( (string) ( $s['ekit_icon_box_btn_text'] ?? 'Learn more' ) );
				$out .= '<a class="text-link"' . $link . '>' . esc_html( $btn ? $btn : 'Learn more' ) . ' ' . sdg_icon( 'arrow-right' ) . '</a>';
			}
			return $out . '</article>';

		case 'button':
			$text = trim( (string) ( $s['text'] ?? '' ) );
			$link = sdg_el_link_attrs( $s['link'] ?? null );
			if ( '' === $text ) {
				return '';
			}
			return $link
				? '<a class="btn btn-maroon"' . $link . '>' . esc_html( $text ) . ' ' . sdg_icon( 'arrow-right' ) . '</a>'
				: '<span class="btn btn-maroon">' . esc_html( $text ) . '</span>';

		case 'woocommerce-products':
			return sdg_el_products( $s );

		case 'image-gallery':
		case 'gallery':
			$items = (array) ( $s['wp_gallery'] ?? $s['gallery'] ?? array() );
			$out   = '';
			foreach ( $items as $item ) {
				$out .= '<figure>' . sdg_el_image_tag( (array) $item, 'medium_large' ) . '</figure>';
			}
			return $out ? '<div class="sdg-el-gallery">' . $out . '</div>' : '';

		case 'elementskit-accordion':
		case 'accordion':
		case 'toggle':
			$items = (array) ( $s['ekit_accordion_items'] ?? $s['ekit_accordion_repeater'] ?? $s['tabs'] ?? array() );
			$out   = '';
			foreach ( $items as $i => $item ) {
				$q = (string) ( $item['acc_title'] ?? $item['tab_title'] ?? '' );
				$a = (string) ( $item['acc_content'] ?? $item['tab_content'] ?? '' );
				if ( '' === $q ) {
					continue;
				}
				$out .= '<details' . ( 0 === $i ? ' open' : '' ) . '><summary>' . esc_html( $q ) . '</summary><div>' . sdg_el_rich_text( $a ) . '</div></details>';
			}
			return $out ? '<div class="sdg-faq sdg-el-accordion">' . $out . '</div>' : '';

		case 'spacer':
		case 'divider':
			return '';

		default:
			// Unknown widget: let Elementor render it so nothing is lost.
			ob_start();
			$ok   = sdg_render_elementor_widget( $post_id, (string) ( $w['id'] ?? '' ) );
			$html = (string) ob_get_clean();
			return $ok && '' !== trim( $html ) ? '<div class="sdg-el-native">' . $html . '</div>' : '';
	}
}

/**
 * The Elementor WooCommerce products widget, as design product cards.
 * Same query as the widget's default: the newest products, rows x columns.
 *
 * @param array $s Widget settings.
 * @return string
 */
function sdg_el_products( $s ) {
	if ( ! function_exists( 'wc_get_products' ) ) {
		return '';
	}
	$columns = max( 1, (int) ( $s['columns'] ?? 4 ) );
	$rows    = max( 1, (int) ( $s['rows'] ?? 4 ) );
	$args    = array(
		'status'     => 'publish',
		'visibility' => 'catalog',
		'limit'      => $columns * $rows,
		'orderby'    => $s['orderby'] ?? 'date',
		'order'      => strtoupper( $s['order'] ?? 'DESC' ),
	);
	if ( 'by_id' === ( $s['query_post_type'] ?? '' ) && ! empty( $s['query_posts_ids'] ) ) {
		$args['include'] = array_map( 'intval', (array) $s['query_posts_ids'] );
	}
	$products = wc_get_products( $args );
	if ( ! $products ) {
		return '';
	}
	$ext = sdg_icon( 'arrow-up-right-from-square' );
	$out = '<div class="product-grid sdg-el-products">';
	foreach ( $products as $p ) {
		$out .= '<a class="product-card" href="' . esc_url( $p->get_permalink() ) . '">'
			. '<div class="product-image">' . $p->get_image( 'woocommerce_single', array( 'loading' => 'lazy' ) ) . '</div>'
			. '<div class="product-caption"><div><span>' . esc_html( strtoupper( sdg_product_kicker( $p ) ) ) . ' &middot; ' . wp_kses_post( wc_price( (float) $p->get_price() ) ) . '</span>'
			. '<h3>' . esc_html( $p->get_name() ) . '</h3></div><span>' . $ext . '</span></div></a>';
	}
	return $out . '</div>';
}

/**
 * Render a column's widgets, keeping runs of buttons together.
 *
 * @param array $el      Column or section.
 * @param int   $post_id Post ID.
 * @param array $skip    Skipped element IDs.
 * @return string
 */
function sdg_el_children( $el, $post_id, $skip ) {
	$out     = '';
	$buttons = '';
	foreach ( (array) ( $el['elements'] ?? array() ) as $child ) {
		if ( 'widget' === ( $child['elType'] ?? '' ) && 'button' === ( $child['widgetType'] ?? '' ) ) {
			$buttons .= sdg_el_widget( $child, $post_id, $skip );
			continue;
		}
		if ( $buttons ) {
			$out    .= '<div class="sdg-el-actions">' . $buttons . '</div>';
			$buttons = '';
		}
		if ( 'widget' === ( $child['elType'] ?? '' ) ) {
			$out .= sdg_el_widget( $child, $post_id, $skip );
		} else {
			$out .= sdg_el_container( $child, $post_id, $skip, true );
		}
	}
	if ( $buttons ) {
		$out .= '<div class="sdg-el-actions">' . $buttons . '</div>';
	}
	return $out;
}

/**
 * Render a section / column / container.
 *
 * @param array $el      Element.
 * @param int   $post_id Post ID.
 * @param array $skip    Skipped element IDs.
 * @param bool  $inner   Nested inside another section.
 * @return string
 */
function sdg_el_container( $el, $post_id, $skip, $inner = false ) {
	$type = $el['elType'] ?? '';
	if ( 'column' === $type ) {
		$bg = sdg_el_bg( $el );
		if ( ! sdg_el_has_widgets( $el ) ) {
			// Image-only column, e.g. the founder photo.
			return $bg ? '<div class="sdg-el-col sdg-el-col-media"><img src="' . esc_url( $bg ) . '" alt="" loading="lazy"></div>' : '';
		}
		return '<div class="sdg-el-col">' . sdg_el_children( $el, $post_id, $skip ) . '</div>';
	}

	// Section or container: columns side by side.
	$children = array_values(
		array_filter(
			(array) ( $el['elements'] ?? array() ),
			function ( $c ) {
				return sdg_el_has_widgets( $c ) || ( 'column' === ( $c['elType'] ?? '' ) && sdg_el_bg( $c ) );
			}
		)
	);
	if ( ! $children ) {
		return '';
	}
	$only_cards = true;
	foreach ( sdg_el_widgets( $el ) as $w ) {
		if ( ! in_array( $w['widgetType'] ?? '', array( 'elementskit-icon-box', 'icon-box' ), true ) ) {
			$only_cards = false;
		}
	}
	$count = count( $children );
	$class = $only_cards ? 'sdg-el-cards' : 'sdg-el-cols';
	$inner_html = '';
	foreach ( $children as $child ) {
		$inner_html .= 'widget' === ( $child['elType'] ?? '' )
			? sdg_el_widget( $child, $post_id, $skip )
			: sdg_el_container( $child, $post_id, $skip, true );
	}
	if ( 1 === $count && ! $only_cards ) {
		return $inner_html;
	}
	return '<div class="' . $class . ' sdg-el-n' . min( $count, 4 ) . '">' . $inner_html . '</div>';
}

/**
 * Render the whole page: a design hero with the first heading as H1, then
 * every section in order.
 *
 * @param int    $post_id Post ID.
 * @param array  $data    Elementor data.
 * @param string $kicker  Hero kicker.
 */
function sdg_el_render_page( $post_id, $data, $kicker = 'SUN DIVERSE GROUP' ) {
	$u     = sdg_urls();
	$first = sdg_el_first_heading( $data );
	$title = $first ? wp_strip_all_tags( str_replace( array( '<br>', '<br/>', '<br />' ), ' ', $first['settings']['title'] ) ) : get_the_title( $post_id );
	$skip  = $first ? array( $first['id'] ) : array();
	?>
	<section class="page-hero sdg-el-hero<?php echo false !== stripos( $title, 'waterproof' ) || false !== stripos( $title, 'damp' ) ? ' sdg-hero-water' : ''; ?>">
		<div class="container">
			<p class="section-kicker light"><?php echo esc_html( $kicker ); ?></p>
			<h1><?php echo esc_html( $title ); ?></h1>
			<div class="sdg-el-hero-actions">
				<a class="btn btn-light" href="<?php echo esc_url( $u['shop'] ); ?>">Shop online <?php echo sdg_icon( 'arrow-right' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></a>
				<a class="btn btn-outline" href="<?php echo esc_url( $u['quote'] ); ?>">Request a quote</a>
			</div>
		</div>
	</section>
	<?php
	$total = count( $data );
	foreach ( $data as $i => $section ) {
		if ( ! sdg_el_has_widgets( $section ) ) {
			continue; // Background-only banners: the hero replaces them.
		}
		$widgets   = sdg_el_widgets( $section );
		$is_cta    = '' !== sdg_el_bg( $section ) && count( $widgets ) <= 3 && $i === $total - 1;
		$has_cards = false;
		foreach ( $widgets as $w ) {
			if ( in_array( $w['widgetType'] ?? '', array( 'elementskit-icon-box', 'icon-box' ), true ) ) {
				$has_cards = true;
			}
		}
		$html = sdg_el_container( $section, $post_id, $skip );
		if ( '' === trim( wp_strip_all_tags( $html, true ) ) && false === strpos( $html, '<img' ) ) {
			continue;
		}
		if ( $is_cta ) {
			echo '<section class="sdg-el-band"><div class="container">' . $html . '</div></section>'; // phpcs:ignore WordPress.Security.EscapeOutput
		} else {
			$alt = $has_cards ? ' sdg-el-alt' : '';
			echo '<section class="section sdg-el-section' . esc_attr( $alt ) . '"><div class="container">' . $html . '</div></section>'; // phpcs:ignore WordPress.Security.EscapeOutput
		}
	}
}
