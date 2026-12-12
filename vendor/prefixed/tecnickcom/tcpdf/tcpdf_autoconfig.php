<?php

/**
 * @file
 * Try to automatically configure some OCA_WorkTime_Vendor_TCPDF constants if not defined.
 * @package com.tecnick.tcpdf
 */

// Disable phar stream wrapper globally.
// if (in_array('phar', stream_get_wrappers(), true)) {
//     stream_wrapper_unregister('phar');
// }

// DOCUMENT_ROOT fix for IIS Webserver
if (!isset($_SERVER['DOCUMENT_ROOT']) or empty($_SERVER['DOCUMENT_ROOT'])) {
    if (isset($_SERVER['SCRIPT_FILENAME'])) {
        $_SERVER['DOCUMENT_ROOT'] = str_replace(
            '\\',
            '/',
            substr($_SERVER['SCRIPT_FILENAME'], 0, 0 - strlen($_SERVER['PHP_SELF'])),
        );
    } elseif (isset($_SERVER['PATH_TRANSLATED'])) {
        $_SERVER['DOCUMENT_ROOT'] = str_replace(
            '\\',
            '/',
            substr(str_replace('\\\\', '\\', $_SERVER['PATH_TRANSLATED']), 0, 0 - strlen($_SERVER['PHP_SELF'])),
        );
    } else {
        // define here your DOCUMENT_ROOT path if the previous fails (e.g. '/var/www')
        $_SERVER['DOCUMENT_ROOT'] = '/';
    }
}
$_SERVER['DOCUMENT_ROOT'] = str_replace('//', '/', $_SERVER['DOCUMENT_ROOT']);
if (substr($_SERVER['DOCUMENT_ROOT'], -1) != '/') {
    $_SERVER['DOCUMENT_ROOT'] .= '/';
}

// Load main configuration file only if the K_TCPDF_EXTERNAL_CONFIG constant is set to false.
if (!defined('WORKTIME_VENDOR_K_TCPDF_EXTERNAL_CONFIG')) {
    // define a list of default config files in order of priority
    $tcpdf_config_files = [
        dirname(__FILE__) . '/config/tcpdf_config.php',
        '/etc/php-tcpdf/tcpdf_config.php',
        '/etc/tcpdf/tcpdf_config.php',
        '/etc/tcpdf_config.php',
    ];
    foreach ($tcpdf_config_files as $tcpdf_config) {
        if (!(@file_exists($tcpdf_config) and is_readable($tcpdf_config))) {
            continue;
        }

        require_once $tcpdf_config;
        break;
    }
}

if (!defined('WORKTIME_VENDOR_K_PATH_MAIN')) {
    define('WORKTIME_VENDOR_K_PATH_MAIN', dirname(__FILE__) . '/');
}

// Load Composer autoloader if available (for tc-lib dependencies).
if (@file_exists(WORKTIME_VENDOR_K_PATH_MAIN . 'vendor/autoload.php')) {
    require_once WORKTIME_VENDOR_K_PATH_MAIN . 'vendor/autoload.php';
}

if (!defined('WORKTIME_VENDOR_K_TCPDF_LIB_PDF_PATH')) {
    $tcpdf_lib_pdf_path = WORKTIME_VENDOR_K_PATH_MAIN . 'vendor/tecnickcom/tc-lib-pdf/src';
    if (@is_dir($tcpdf_lib_pdf_path)) {
        define('WORKTIME_VENDOR_K_TCPDF_LIB_PDF_PATH', $tcpdf_lib_pdf_path);
    }
}

if (!defined('WORKTIME_VENDOR_K_PATH_FONTS')) {
    $tcpdf_fonts_dirs = [];
    if (class_exists('OCA\WorkTime\Vendor\Composer\InstalledVersions', false)) {
        try {
            $tcpdf_fonts_pkg = \OCA\WorkTime\Vendor\Composer\InstalledVersions::getInstallPath('tecnickcom/tc-lib-pdf-font');
            if (is_string($tcpdf_fonts_pkg) && $tcpdf_fonts_pkg !== '') {
                $tcpdf_fonts_dirs[] = rtrim($tcpdf_fonts_pkg, '/\\') . '/target/fonts/';
            }
        } catch (Throwable) {
            // tc-lib-pdf-font is not installed through Composer
        }
    }

    // TCPDF as the root project: the package is under its own vendor directory.
    $tcpdf_fonts_dirs[] = WORKTIME_VENDOR_K_PATH_MAIN . 'vendor/tecnickcom/tc-lib-pdf-font/target/fonts/';
    // TCPDF as a dependency: the package is a sibling in the same vendor directory.
    $tcpdf_fonts_dirs[] = dirname(WORKTIME_VENDOR_K_PATH_MAIN) . '/tc-lib-pdf-font/target/fonts/';

    $tcpdf_fonts_path = $tcpdf_fonts_dirs[0];
    foreach ($tcpdf_fonts_dirs as $tcpdf_fonts_dir) {
        if (!@is_dir($tcpdf_fonts_dir)) {
            continue;
        }

        // Canonical path: the file helper rejects paths with '..' segments,
        // which Composer\InstalledVersions::getInstallPath() may return.
        $tcpdf_fonts_real = realpath($tcpdf_fonts_dir);
        $tcpdf_fonts_path = $tcpdf_fonts_real !== false ? rtrim($tcpdf_fonts_real, '/\\') . '/' : $tcpdf_fonts_dir;
        break;
    }
    define('WORKTIME_VENDOR_K_PATH_FONTS', $tcpdf_fonts_path);
}

if (!defined('WORKTIME_VENDOR_K_PATH_URL')) {
    $k_path_url = WORKTIME_VENDOR_K_PATH_MAIN; // default value for console mode
    if (isset($_SERVER['HTTP_HOST']) and !empty($_SERVER['HTTP_HOST'])) {
        if (isset($_SERVER['HTTPS']) and !empty($_SERVER['HTTPS']) and strtolower($_SERVER['HTTPS']) != 'off') {
            $k_path_url = 'https://';
        } else {
            $k_path_url = 'http://';
        }
        $k_path_url .= $_SERVER['HTTP_HOST'];
        $k_path_url .= str_replace('\\', '/', substr(WORKTIME_VENDOR_K_PATH_MAIN, strlen($_SERVER['DOCUMENT_ROOT']) - 1));
    }
    define('WORKTIME_VENDOR_K_PATH_URL', $k_path_url);
}

if (!defined('WORKTIME_VENDOR_K_PATH_IMAGES')) {
    $tcpdf_images_dirs = [
        WORKTIME_VENDOR_K_PATH_MAIN . 'examples/images/',
        WORKTIME_VENDOR_K_PATH_MAIN . 'images/',
        '/usr/share/doc/php-tcpdf/examples/images/',
        '/usr/share/doc/tcpdf/examples/images/',
        '/usr/share/doc/php/tcpdf/examples/images/',
        '/var/www/tcpdf/images/',
        '/var/www/html/tcpdf/images/',
        '/usr/local/apache2/htdocs/tcpdf/images/',
        WORKTIME_VENDOR_K_PATH_MAIN,
    ];
    foreach ($tcpdf_images_dirs as $tcpdf_images_path) {
        if (!@file_exists($tcpdf_images_path)) {
            continue;
        }

        define('WORKTIME_VENDOR_K_PATH_IMAGES', $tcpdf_images_path);
        break;
    }
}

if (!defined('WORKTIME_VENDOR_PDF_HEADER_LOGO')) {
    $tcpdf_header_logo = '';
    if (@file_exists(WORKTIME_VENDOR_K_PATH_IMAGES . 'tcpdf_logo.jpg')) {
        $tcpdf_header_logo = 'tcpdf_logo.jpg';
    }
    define('WORKTIME_VENDOR_PDF_HEADER_LOGO', $tcpdf_header_logo);
}

if (!defined('WORKTIME_VENDOR_PDF_HEADER_LOGO_WIDTH')) {
    if (!empty($tcpdf_header_logo)) {
        define('WORKTIME_VENDOR_PDF_HEADER_LOGO_WIDTH', 30);
    } else {
        define('WORKTIME_VENDOR_PDF_HEADER_LOGO_WIDTH', 0);
    }
}

if (!defined('WORKTIME_VENDOR_K_PATH_CACHE')) {
    $K_PATH_CACHE = ini_get('upload_tmp_dir') ? ini_get('upload_tmp_dir') : sys_get_temp_dir();
    if (substr($K_PATH_CACHE, -1) != '/') {
        $K_PATH_CACHE .= '/';
    }
    define('WORKTIME_VENDOR_K_PATH_CACHE', $K_PATH_CACHE);
}

if (!defined('WORKTIME_VENDOR_K_BLANK_IMAGE')) {
    define('WORKTIME_VENDOR_K_BLANK_IMAGE', '_blank.png');
}

if (!defined('WORKTIME_VENDOR_PDF_PAGE_FORMAT')) {
    define('WORKTIME_VENDOR_PDF_PAGE_FORMAT', 'A4');
}

if (!defined('WORKTIME_VENDOR_PDF_PAGE_ORIENTATION')) {
    define('WORKTIME_VENDOR_PDF_PAGE_ORIENTATION', 'P');
}

if (!defined('WORKTIME_VENDOR_PDF_CREATOR')) {
    define('WORKTIME_VENDOR_PDF_CREATOR', 'OCA_WorkTime_Vendor_TCPDF');
}

if (!defined('WORKTIME_VENDOR_PDF_AUTHOR')) {
    define('WORKTIME_VENDOR_PDF_AUTHOR', 'OCA_WorkTime_Vendor_TCPDF');
}

if (!defined('WORKTIME_VENDOR_PDF_HEADER_TITLE')) {
    define('WORKTIME_VENDOR_PDF_HEADER_TITLE', 'TCPDF Example');
}

if (!defined('WORKTIME_VENDOR_PDF_HEADER_STRING')) {
    define('WORKTIME_VENDOR_PDF_HEADER_STRING', "Nicola Asuni - Tecnick.com\nhttps://tcpdf.org");
}

if (!defined('WORKTIME_VENDOR_PDF_UNIT')) {
    define('WORKTIME_VENDOR_PDF_UNIT', 'mm');
}

if (!defined('WORKTIME_VENDOR_PDF_MARGIN_HEADER')) {
    define('WORKTIME_VENDOR_PDF_MARGIN_HEADER', 5);
}

if (!defined('WORKTIME_VENDOR_PDF_MARGIN_FOOTER')) {
    define('WORKTIME_VENDOR_PDF_MARGIN_FOOTER', 10);
}

if (!defined('WORKTIME_VENDOR_PDF_MARGIN_TOP')) {
    define('WORKTIME_VENDOR_PDF_MARGIN_TOP', 27);
}

if (!defined('WORKTIME_VENDOR_PDF_MARGIN_BOTTOM')) {
    define('WORKTIME_VENDOR_PDF_MARGIN_BOTTOM', 25);
}

if (!defined('WORKTIME_VENDOR_PDF_MARGIN_LEFT')) {
    define('WORKTIME_VENDOR_PDF_MARGIN_LEFT', 15);
}

if (!defined('WORKTIME_VENDOR_PDF_MARGIN_RIGHT')) {
    define('WORKTIME_VENDOR_PDF_MARGIN_RIGHT', 15);
}

if (!defined('WORKTIME_VENDOR_PDF_FONT_NAME_MAIN')) {
    define('WORKTIME_VENDOR_PDF_FONT_NAME_MAIN', 'helvetica');
}

if (!defined('WORKTIME_VENDOR_PDF_FONT_SIZE_MAIN')) {
    define('WORKTIME_VENDOR_PDF_FONT_SIZE_MAIN', 10);
}

if (!defined('WORKTIME_VENDOR_PDF_FONT_NAME_DATA')) {
    define('WORKTIME_VENDOR_PDF_FONT_NAME_DATA', 'helvetica');
}

if (!defined('WORKTIME_VENDOR_PDF_FONT_SIZE_DATA')) {
    define('WORKTIME_VENDOR_PDF_FONT_SIZE_DATA', 8);
}

if (!defined('WORKTIME_VENDOR_PDF_FONT_MONOSPACED')) {
    define('WORKTIME_VENDOR_PDF_FONT_MONOSPACED', 'courier');
}

if (!defined('WORKTIME_VENDOR_PDF_IMAGE_SCALE_RATIO')) {
    define('WORKTIME_VENDOR_PDF_IMAGE_SCALE_RATIO', 96 / 72);
}

if (!defined('WORKTIME_VENDOR_HEAD_MAGNIFICATION')) {
    define('WORKTIME_VENDOR_HEAD_MAGNIFICATION', 1.1);
}

if (!defined('WORKTIME_VENDOR_K_CELL_HEIGHT_RATIO')) {
    define('WORKTIME_VENDOR_K_CELL_HEIGHT_RATIO', 1.25);
}

if (!defined('WORKTIME_VENDOR_K_TITLE_MAGNIFICATION')) {
    define('WORKTIME_VENDOR_K_TITLE_MAGNIFICATION', 1.3);
}

if (!defined('WORKTIME_VENDOR_K_SMALL_RATIO')) {
    define('WORKTIME_VENDOR_K_SMALL_RATIO', 2 / 3);
}

if (!defined('WORKTIME_VENDOR_K_THAI_TOPCHARS')) {
    define('WORKTIME_VENDOR_K_THAI_TOPCHARS', true);
}

if (!defined('WORKTIME_VENDOR_K_TCPDF_CALLS_IN_HTML')) {
    define('WORKTIME_VENDOR_K_TCPDF_CALLS_IN_HTML', false);
}

if (!defined('WORKTIME_VENDOR_K_ALLOWED_TCPDF_TAGS')) {
    define('WORKTIME_VENDOR_K_ALLOWED_TCPDF_TAGS', '');
}

if (!defined('WORKTIME_VENDOR_K_TCPDF_THROW_EXCEPTION_ERROR')) {
    define('WORKTIME_VENDOR_K_TCPDF_THROW_EXCEPTION_ERROR', false);
}

if (!defined('WORKTIME_VENDOR_K_TIMEZONE')) {
    define('WORKTIME_VENDOR_K_TIMEZONE', @date_default_timezone_get());
}

// ----------------------------------------------------------------------------
// File-access security model (tc-lib-pdf / tc-lib-file).
//
// External resources (images, fonts, SVG, imported PDFs, ...) are loaded
// through a sandboxed file helper. Local reads are restricted to an allowlist
// of trusted directories and remote (HTTP/HTTPS) reads are DISABLED unless an
// explicit allowlist of host names is provided. The constants below feed that
// sandbox; safe defaults keep remote loading off and only the bundled/runtime
// asset directories readable.
// ----------------------------------------------------------------------------

// Additional trusted local directories the library may read files from, and
// write to for the Output() 'F', 'FI' and 'FD' destinations.
// Array of absolute path prefixes, merged on top of the built-in defaults
// (system temp dir, K_PATH_MAIN, the bundled vendor dir, the working
// directory, K_PATH_FONTS, K_PATH_IMAGES and the running script directory).
// The built-in defaults are always included; this only ever widens access.
// Must be defined before this file is loaded. Entries that do not resolve to
// an existing directory are ignored. Listing the system temp dir also allows
// HTML, CSS and SVG markup to read from it.
if (!defined('WORKTIME_VENDOR_K_ALLOWED_PATHS')) {
    define('WORKTIME_VENDOR_K_ALLOWED_PATHS', []);
}

// Trusted remote host names that enable HTTP/HTTPS resource loading.
// Array of exact host names (e.g. ['cdn.example.com', 'example.org']).
// Leave EMPTY to keep remote URL loading disabled (recommended default and
// the only protection against SSRF when rendering untrusted content).
if (!defined('WORKTIME_VENDOR_K_ALLOWED_HOSTS')) {
    define('WORKTIME_VENDOR_K_ALLOWED_HOSTS', []);
}

// Maximum size, in bytes, accepted for a single remote download.
// Reads exceeding this limit are rejected. Default: 52428800 (50 MiB).
if (!defined('WORKTIME_VENDOR_K_MAX_REMOTE_SIZE')) {
    define('WORKTIME_VENDOR_K_MAX_REMOTE_SIZE', 52428800);
}

// Custom cURL options (array of CURLOPT_* => value) merged over the library
// defaults for remote downloads. Security-critical options (TLS verification,
// redirect handling) are enforced upstream and cannot be overridden here.
if (!defined('WORKTIME_VENDOR_K_CURLOPTS')) {
    define('WORKTIME_VENDOR_K_CURLOPTS', []);
}
