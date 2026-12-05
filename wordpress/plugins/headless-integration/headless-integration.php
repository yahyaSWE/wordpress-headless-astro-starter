<?php
/**
 * Plugin Name:       Headless Integration
 * Description:       Read-only REST endpoints for the headless Astro frontend, and automatic publishing via GitHub Actions.
 * Version:           1.3.0
 * Requires at least: 6.5
 * Requires PHP:      8.1
 * Requires Plugins:  jet-engine
 * License:           GPL-2.0-or-later
 * Text Domain:       headless-integration
 */

declare(strict_types=1);

namespace HeadlessIntegration;

if (!defined('ABSPATH')) {
    exit;
}

const REST_NAMESPACE = 'headless/v1';
const OPTIONS_PAGE_SLUG = 'site-settings';
/** Increase when a response shape changes; the Astro mappers check it. */
const SITE_SETTINGS_SCHEMA_VERSION = 3;
const NAVIGATION_SCHEMA_VERSION = 1;

/** Menu locations editors assign under Appearance → Menus. */
const MENU_LOCATIONS = [
    'headless-primary' => 'Huvudmeny (webbplats)',
    'headless-footer'  => 'Sidfot (webbplats)',
];

require_once __DIR__ . '/publish.php';

add_action('rest_api_init', __NAMESPACE__ . '\\register_routes');
add_action('after_setup_theme', __NAMESPACE__ . '\\register_menu_locations', 20);

/** Registering locations also enables Appearance → Menus on block themes. */
function register_menu_locations(): void
{
    register_nav_menus(MENU_LOCATIONS);
}

function register_routes(): void
{
    register_rest_route(REST_NAMESPACE, '/site-settings', [
        'methods'             => \WP_REST_Server::READABLE,
        'callback'            => __NAMESPACE__ . '\\get_site_settings',
        // Public on purpose: returns only the allow-listed public fields below.
        'permission_callback' => '__return_true',
        'args'                => [],
    ]);

    register_rest_route(REST_NAMESPACE, '/navigation', [
        'methods'             => \WP_REST_Server::READABLE,
        'callback'            => __NAMESPACE__ . '\\get_navigation',
        // Public on purpose: menus are shown on the public website anyway.
        'permission_callback' => '__return_true',
        'args'                => [],
    ]);
}

/**
 * GET /wp-json/headless/v1/site-settings
 *
 * Returns public business information from the JetEngine options page
 * "Webbplatsinställningar". Never add credentials or private data here.
 */
function get_site_settings(): \WP_REST_Response
{
    $cta_label = text(option('global_cta_label'));
    $cta_url   = url(option('global_cta_url'));

    $data = [
        'schema_version'          => SITE_SETTINGS_SCHEMA_VERSION,
        'company_name'            => text(option('company_name')),
        'tagline'                 => text(option('tagline')),
        // v3: current availability, e.g. "Tar in ett fåtal nya uppdrag från januari 2027".
        'availability'            => text(option('availability')),
        'contact_email'           => sanitize_email((string) option('contact_email')),
        'contact_phone'           => text(option('contact_phone')),
        'seo_title_template'      => text(option('seo_title_template')),
        'seo_default_description' => sanitize_textarea_field((string) option('seo_default_description')),
        'seo_default_image'       => media(option('seo_default_image')),
        'global_cta'              => ($cta_label !== '' && $cta_url !== '') ? ['label' => $cta_label, 'url' => $cta_url] : null,
        'structured_data_type'    => in_array(option('structured_data_type'), ['Organization', 'Person'], true)
            ? option('structured_data_type')
            : 'Organization',
        'social_links'            => social_links(option('social_links')),
        // Settings → Reading → "Your homepage displays" → a static page. 0 = not set.
        'front_page_id'           => get_option('show_on_front') === 'page' ? (int) get_option('page_on_front') : 0,
    ];

    $response = new \WP_REST_Response($data, 200);
    // Read at build time; short public caching is fine.
    $response->header('Cache-Control', 'public, max-age=60');
    return $response;
}

/**
 * Reads one field of the options page. Uses the JetEngine API (works for any
 * storage type) and falls back to the default array storage in wp_options.
 */
function option(string $name): mixed
{
    if (function_exists('jet_engine') && isset(jet_engine()->listings->data)) {
        return jet_engine()->listings->data->get_option(OPTIONS_PAGE_SLUG . '::' . $name);
    }

    $all = get_option(OPTIONS_PAGE_SLUG, []);
    return is_array($all) && array_key_exists($name, $all) ? $all[$name] : null;
}

function text(mixed $value): string
{
    return is_scalar($value) ? sanitize_text_field((string) $value) : '';
}

/** Allows root-relative paths, anchors, mailto:, tel: and http(s) URLs. */
function url(mixed $value): string
{
    $value = text($value);
    if ($value === '') {
        return '';
    }
    if (preg_match('#^(/|\#)#', $value)) {
        return $value;
    }
    return esc_url_raw($value, ['http', 'https', 'mailto', 'tel']);
}

/**
 * Media field configured as "Array with media ID and URL". Also accepts a
 * plain attachment ID or URL, in case the field format is changed later.
 *
 * @return array{url: string, alt: string, width: int|null, height: int|null}|null
 */
function media(mixed $value): ?array
{
    $id = 0;
    if (is_array($value) && isset($value['id'])) {
        $id = (int) $value['id'];
    } elseif (is_numeric($value)) {
        $id = (int) $value;
    }

    if ($id > 0) {
        $src = wp_get_attachment_image_src($id, 'full');
        if (!$src) {
            return null;
        }
        return [
            'url'    => (string) $src[0],
            'alt'    => sanitize_text_field((string) get_post_meta($id, '_wp_attachment_image_alt', true)),
            'width'  => isset($src[1]) ? (int) $src[1] : null,
            'height' => isset($src[2]) ? (int) $src[2] : null,
        ];
    }

    $url = is_array($value) && isset($value['url']) ? $value['url'] : $value;
    $url = is_string($url) ? esc_url_raw($url, ['http', 'https']) : '';
    return $url !== '' ? ['url' => $url, 'alt' => '', 'width' => null, 'height' => null] : null;
}

/**
 * JetEngine repeater rows (keyed item-0, item-1, …) to a list.
 *
 * @return list<array{platform: string, url: string}>
 */
function social_links(mixed $rows): array
{
    if (!is_array($rows)) {
        return [];
    }

    $links = [];
    foreach ($rows as $row) {
        if (!is_array($row)) {
            continue;
        }
        $platform = strtolower(text($row['platform'] ?? ''));
        $link     = esc_url_raw(text($row['url'] ?? ''), ['http', 'https']);
        if ($platform !== '' && $link !== '') {
            $links[] = ['platform' => $platform, 'url' => $link];
        }
    }
    return $links;
}

/**
 * GET /wp-json/headless/v1/navigation
 *
 * Menus assigned to the headless menu locations, as trees. Links to WordPress
 * content are returned with their object type and id so the frontend can build
 * its own URLs; custom links are returned as entered.
 */
function get_navigation(): \WP_REST_Response
{
    $locations = get_nav_menu_locations();

    $response = new \WP_REST_Response([
        'schema_version' => NAVIGATION_SCHEMA_VERSION,
        'primary'        => menu_tree($locations['headless-primary'] ?? 0),
        'footer'         => menu_tree($locations['headless-footer'] ?? 0),
    ], 200);
    $response->header('Cache-Control', 'public, max-age=60');
    return $response;
}

/**
 * @return list<array<string, mixed>>
 */
function menu_tree(int $menu_id): array
{
    if ($menu_id <= 0) {
        return [];
    }

    $items = wp_get_nav_menu_items($menu_id, ['update_post_term_cache' => false]);
    if (!is_array($items)) {
        return [];
    }

    $nodes    = [];
    $children = [];
    foreach ($items as $item) {
        // Skip items pointing at unpublished or deleted content.
        if (!empty($item->_invalid)) {
            continue;
        }
        if ($item->type === 'post_type' && get_post_status((int) $item->object_id) !== 'publish') {
            continue;
        }

        $nodes[(int) $item->ID] = [
            'id'          => (int) $item->ID,
            'label'       => text($item->title),
            'type'        => text($item->type),        // post_type | taxonomy | custom
            'object'      => text($item->object),      // page | projects | custom | …
            'object_id'   => (int) $item->object_id,
            'object_slug' => $item->type === 'post_type' ? (string) get_post_field('post_name', (int) $item->object_id) : '',
            'url'         => esc_url_raw((string) $item->url, ['http', 'https', 'mailto', 'tel']) ?: text($item->url),
            'new_tab'     => $item->target === '_blank',
            'children'    => [],
        ];
        $children[(int) $item->menu_item_parent][] = (int) $item->ID;
    }

    $build = static function (int $parent_id) use (&$build, &$nodes, $children): array {
        $branch = [];
        foreach ($children[$parent_id] ?? [] as $id) {
            if (!isset($nodes[$id])) {
                continue;
            }
            $node             = $nodes[$id];
            $node['children'] = $build($id);
            $branch[]         = $node;
        }
        return $branch;
    };

    return $build(0);
}
