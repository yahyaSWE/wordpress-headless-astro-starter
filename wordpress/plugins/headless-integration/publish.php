<?php
/**
 * Automatic publishing: asks GitHub Actions to rebuild and deploy the Astro
 * site (repository_dispatch "wordpress-content-updated") when content that
 * appears on the site changes.
 *
 * Configuration, in order of precedence:
 *   1. wp-config.php:  define('HEADLESS_GITHUB_REPO', 'owner/repo');
 *                      define('HEADLESS_GITHUB_TOKEN', 'github_pat_…');
 *   2. Settings → Publicering (stored in wp_options, never printed back).
 *
 * The token is a fine-grained GitHub token limited to the one repository with
 * "Contents: Read and write" (required for repository_dispatch).
 */

declare(strict_types=1);

namespace HeadlessIntegration\Publish;

if (!defined('ABSPATH')) {
    exit;
}

const EVENT_TYPE        = 'wordpress-content-updated';
const OPTION_REPO       = 'headless_github_repo';
const OPTION_TOKEN      = 'headless_github_token';
const OPTION_LAST       = 'headless_last_dispatch';
const THROTTLE_SECONDS  = 60;
const CRON_HOOK         = 'headless_integration_dispatch';
const SETTINGS_PAGE     = 'headless-publish';

/** Content types whose changes affect the public site. */
const POST_TYPES = ['page', 'projects', 'services', 'offers'];
const TAXONOMIES = ['project_category', 'project_tag'];
const OPTION_PAGES = ['site-settings'];

/* ---------------------------------------------------------------------------
 * Triggers
 * ------------------------------------------------------------------------ */

add_action('transition_post_status', __NAMESPACE__ . '\\on_post_status', 10, 3);
add_action('wp_update_nav_menu', __NAMESPACE__ . '\\on_menu_update');
add_action('edited_term', __NAMESPACE__ . '\\on_term_change', 10, 3);
add_action('created_term', __NAMESPACE__ . '\\on_term_change', 10, 3);
add_action('delete_term', __NAMESPACE__ . '\\on_term_change', 10, 3);
add_action('updated_option', __NAMESPACE__ . '\\on_option_update', 10, 1);
add_action('update_option_page_on_front', __NAMESPACE__ . '\\on_front_page_change');
add_action(CRON_HOOK, __NAMESPACE__ . '\\run_scheduled_dispatch');

/** Published, updated, unpublished or trashed content. Autosaves and revisions are ignored. */
function on_post_status(string $new_status, string $old_status, \WP_Post $post): void
{
    if (!in_array($post->post_type, POST_TYPES, true)) {
        return;
    }
    if (wp_is_post_revision($post) || wp_is_post_autosave($post)) {
        return;
    }
    if ($new_status !== 'publish' && $old_status !== 'publish') {
        return; // Draft-only changes do not affect the site.
    }
    request_dispatch(sprintf('%s "%s" %s→%s', $post->post_type, $post->post_name, $old_status, $new_status));
}

function on_menu_update(int $menu_id): void
{
    request_dispatch('menu ' . $menu_id . ' updated');
}

function on_term_change(int $term_id, int $tt_id, string $taxonomy): void
{
    if (in_array($taxonomy, TAXONOMIES, true)) {
        request_dispatch($taxonomy . ' ' . $term_id . ' changed');
    }
}

/** JetEngine options pages with default storage are saved as one option named after the page slug. */
function on_option_update(string $option): void
{
    if (in_array($option, OPTION_PAGES, true)) {
        request_dispatch('options page "' . $option . '" saved');
    }
}

function on_front_page_change(): void
{
    request_dispatch('front page changed');
}

/* ---------------------------------------------------------------------------
 * Dispatch with throttling
 * ------------------------------------------------------------------------ */

/**
 * Sends at most one dispatch per THROTTLE_SECONDS. Changes inside the window
 * are covered by one follow-up dispatch at the end of it. The workflow also
 * cancels older runs, so bursts end in a single deployment.
 */
function request_dispatch(string $reason): void
{
    if (!is_configured()) {
        return;
    }
    if (get_transient('headless_dispatch_lock')) {
        if (!wp_next_scheduled(CRON_HOOK)) {
            wp_schedule_single_event(time() + THROTTLE_SECONDS, CRON_HOOK, [$reason]);
        }
        return;
    }
    set_transient('headless_dispatch_lock', 1, THROTTLE_SECONDS);
    send_dispatch($reason, false);
}

function run_scheduled_dispatch(string $reason = 'scheduled'): void
{
    set_transient('headless_dispatch_lock', 1, THROTTLE_SECONDS);
    send_dispatch($reason . ' (batched)', true);
}

/**
 * POST /repos/{owner}/{repo}/dispatches. Returns true on HTTP 204.
 * Non-blocking requests cannot report the status; they are logged as "sent".
 */
function send_dispatch(string $reason, bool $blocking): bool
{
    $repo  = repo();
    $token = token();
    if ($repo === '' || $token === '') {
        return false;
    }

    $response = wp_remote_post('https://api.github.com/repos/' . $repo . '/dispatches', [
        'timeout'  => $blocking ? 15 : 3,
        'blocking' => $blocking,
        'headers'  => [
            'Accept'               => 'application/vnd.github+json',
            'Authorization'        => 'Bearer ' . $token,
            'X-GitHub-Api-Version' => '2022-11-28',
            'User-Agent'           => 'headless-integration-wordpress-plugin',
            'Content-Type'         => 'application/json',
        ],
        'body'     => wp_json_encode([
            'event_type'     => EVENT_TYPE,
            'client_payload' => ['reason' => mb_substr($reason, 0, 200)],
        ]),
    ]);

    if (is_wp_error($response)) {
        $status = 'error: ' . $response->get_error_message();
        $ok     = false;
    } elseif (!$blocking) {
        $status = 'sent';
        $ok     = true;
    } else {
        $code   = (int) wp_remote_retrieve_response_code($response);
        $ok     = $code === 204;
        $status = $ok ? 'accepted (204)' : 'failed (HTTP ' . $code . ')';
    }

    update_option(OPTION_LAST, ['time' => time(), 'reason' => $reason, 'status' => $status], false);
    return $ok;
}

/* ---------------------------------------------------------------------------
 * Configuration
 * ------------------------------------------------------------------------ */

function repo(): string
{
    $repo = defined('HEADLESS_GITHUB_REPO') ? (string) HEADLESS_GITHUB_REPO : (string) get_option(OPTION_REPO, '');
    return preg_match('#^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$#', $repo) ? $repo : '';
}

function token(): string
{
    return defined('HEADLESS_GITHUB_TOKEN') ? (string) HEADLESS_GITHUB_TOKEN : (string) get_option(OPTION_TOKEN, '');
}

function is_configured(): bool
{
    return repo() !== '' && token() !== '';
}

/* ---------------------------------------------------------------------------
 * Admin: Settings → Publicering, and a "Publicera webbplatsen" button
 * ------------------------------------------------------------------------ */

add_action('admin_menu', __NAMESPACE__ . '\\register_settings_page');
add_action('admin_post_headless_save_publish_settings', __NAMESPACE__ . '\\handle_save_settings');
add_action('admin_post_headless_publish_now', __NAMESPACE__ . '\\handle_publish_now');
add_action('admin_bar_menu', __NAMESPACE__ . '\\add_admin_bar_button', 100);

function register_settings_page(): void
{
    add_options_page('Publicering', 'Publicering', 'manage_options', SETTINGS_PAGE, __NAMESPACE__ . '\\render_settings_page');
}

function add_admin_bar_button(\WP_Admin_Bar $bar): void
{
    if (!current_user_can('edit_pages') || !is_configured()) {
        return;
    }
    $bar->add_node([
        'id'    => 'headless-publish-now',
        'title' => 'Publicera webbplatsen',
        'href'  => wp_nonce_url(admin_url('admin-post.php?action=headless_publish_now'), 'headless_publish_now'),
    ]);
}

function handle_publish_now(): void
{
    if (!current_user_can('edit_pages')) {
        wp_die('Du har inte behörighet att publicera webbplatsen.', 403);
    }
    check_admin_referer('headless_publish_now');
    $ok = send_dispatch('manual publish by ' . wp_get_current_user()->user_login, true);
    wp_safe_redirect(add_query_arg('headless_published', $ok ? '1' : '0', wp_get_referer() ?: admin_url()));
    exit;
}

add_action('admin_notices', static function (): void {
    if (!isset($_GET['headless_published'])) {
        return;
    }
    $ok = $_GET['headless_published'] === '1';
    printf(
        '<div class="notice notice-%s is-dismissible"><p>%s</p></div>',
        $ok ? 'success' : 'error',
        esc_html($ok
            ? 'Publicering startad. Webbplatsen uppdateras om några minuter.'
            : 'Publiceringen kunde inte startas. Se Inställningar → Publicering.')
    );
});

function handle_save_settings(): void
{
    if (!current_user_can('manage_options')) {
        wp_die('Du har inte behörighet.', 403);
    }
    check_admin_referer('headless_save_publish_settings');

    if (!defined('HEADLESS_GITHUB_REPO')) {
        update_option(OPTION_REPO, sanitize_text_field(wp_unslash($_POST['repo'] ?? '')), false);
    }
    $new_token = trim((string) wp_unslash($_POST['token'] ?? ''));
    if (!defined('HEADLESS_GITHUB_TOKEN') && $new_token !== '') {
        update_option(OPTION_TOKEN, $new_token, false);
    }
    if (!defined('HEADLESS_GITHUB_TOKEN') && !empty($_POST['remove_token'])) {
        delete_option(OPTION_TOKEN);
    }

    wp_safe_redirect(add_query_arg('updated', '1', admin_url('options-general.php?page=' . SETTINGS_PAGE)));
    exit;
}

function render_settings_page(): void
{
    if (!current_user_can('manage_options')) {
        return;
    }
    $last          = get_option(OPTION_LAST);
    $repo_constant = defined('HEADLESS_GITHUB_REPO');
    $token_const   = defined('HEADLESS_GITHUB_TOKEN');
    $has_token     = token() !== '';
    ?>
    <div class="wrap">
        <h1>Publicering</h1>
        <p>När sidor, projekt, tjänster, menyer eller webbplatsinställningar ändras startar WordPress en ny
            publicering av webbplatsen via GitHub Actions. Det tar normalt några minuter.</p>

        <?php if (isset($_GET['updated'])) : ?>
            <div class="notice notice-success is-dismissible"><p>Inställningarna sparades.</p></div>
        <?php endif; ?>

        <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
            <input type="hidden" name="action" value="headless_save_publish_settings">
            <?php wp_nonce_field('headless_save_publish_settings'); ?>
            <table class="form-table" role="presentation">
                <tr>
                    <th scope="row"><label for="headless-repo">GitHub-repo</label></th>
                    <td>
                        <input id="headless-repo" name="repo" type="text" class="regular-text" placeholder="owner/repo"
                               value="<?php echo esc_attr(repo()); ?>" <?php disabled($repo_constant); ?>>
                        <?php if ($repo_constant) : ?><p class="description">Satt i wp-config.php.</p><?php endif; ?>
                    </td>
                </tr>
                <tr>
                    <th scope="row"><label for="headless-token">GitHub-token</label></th>
                    <td>
                        <input id="headless-token" name="token" type="password" class="regular-text" autocomplete="off"
                               placeholder="<?php echo esc_attr($has_token ? '•••••••• (sparad)' : 'github_pat_…'); ?>"
                               <?php disabled($token_const); ?>>
                        <p class="description">
                            <?php echo $token_const
                                ? 'Satt i wp-config.php.'
                                : 'Fine-grained token för just detta repo med behörigheten "Contents: Read and write". Lämna tomt för att behålla den sparade.'; ?>
                        </p>
                        <?php if ($has_token && !$token_const) : ?>
                            <label><input type="checkbox" name="remove_token" value="1"> Ta bort sparad token</label>
                        <?php endif; ?>
                    </td>
                </tr>
            </table>
            <?php submit_button('Spara'); ?>
        </form>

        <h2>Status</h2>
        <p>
            <?php if (!is_configured()) : ?>
                Automatisk publicering är <strong>inte aktiv</strong> – ange repo och token.
            <?php else : ?>
                Automatisk publicering är <strong>aktiv</strong>.
            <?php endif; ?>
        </p>
        <?php if (is_array($last)) : ?>
            <p>Senaste utskick: <?php echo esc_html(wp_date('Y-m-d H:i', (int) $last['time'])); ?> –
                <?php echo esc_html((string) $last['status']); ?>
                (<?php echo esc_html((string) $last['reason']); ?>)</p>
        <?php endif; ?>
        <?php if (is_configured()) : ?>
            <p><a class="button button-primary"
                  href="<?php echo esc_url(wp_nonce_url(admin_url('admin-post.php?action=headless_publish_now'), 'headless_publish_now')); ?>">
                    Publicera webbplatsen nu</a></p>
        <?php endif; ?>
    </div>
    <?php
}
