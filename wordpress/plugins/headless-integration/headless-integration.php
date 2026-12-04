<?php
/**
 * Plugin Name:       Headless Integration
 * Description:       Read-only REST endpoints for the headless Astro frontend. Exposes only approved public fields.
 * Version:           1.0.0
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
/** Increase when the response shape changes; the Astro mapper checks it. */
const SITE_SETTINGS_SCHEMA_VERSION = 1;

add_action('rest_api_init', __NAMESPACE__ . '\\register_routes');

function register_routes(): void
{
    register_rest_route(REST_NAMESPACE, '/site-settings', [
        'methods'             => \WP_REST_Server::READABLE,
        'callback'            => __NAMESPACE__ . '\\get_site_settings',
        // Public on purpose: returns only the allow-listed public fields below.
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
