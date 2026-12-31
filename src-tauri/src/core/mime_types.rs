//! The ONE table of static-file types, and its form for each web server that needs one.
//!
//! Every web server answers "what is a `.webp`?" from a different place: nginx from a
//! `types {}` block, Caddy (FrankenPHP) from Go's `mime` package — which reads the HOST's
//! tables — OpenLiteSpeed from a `mime.properties` shipped beside its binary, Apache from
//! httpd's own `mime.types`. Left alone, one site gives a different `Content-Type` per
//! server and per machine:
//!
//! - nginx's first inline list had eight entries, so a `.webp` upload — what WordPress
//!   makes by default — a `.woff2`, an `.ico`, a `.pdf` came back
//!   `application/octet-stream` (issue #28, 31 Dec 2026). A browser still drew the image,
//!   which is why it went unseen; a client that checks the declared type against the bytes
//!   refused every WebP, and under `X-Content-Type-Options: nosniff` a browser refuses a
//!   font or a stylesheet sent with the wrong type.
//! - FrankenPHP 1.14.2 sent NO `Content-Type` for `.woff`/`.woff2`/`.ttf`/`.otf` on
//!   Windows 10 (the registry names none), called an `.otf` an OpenDocument formula
//!   template on Ubuntu 22.04, and nothing for `.webmanifest` anywhere (issue #31,
//!   measured 31 Dec 2026 on the dev Mac, the Dell and the 22.04 VM).
//! - OpenLiteSpeed 1.9.3's shipped map has no `wasm`, `map`, `webmanifest`, `csv`, `vtt`
//!   or `jxl` — a `.wasm` as `application/octet-stream` fails
//!   `WebAssembly.instantiateStreaming` — and calls an `.otf` `application/x-font-woff`.
//!
//! - Apache (httpd 2.4.68 on macOS, 2.4.69 on Windows) sent no `Content-Type` for `.map`,
//!   `.webmanifest` or `.vtt`: httpd's `mime.types` names none of them (issue #33).
//!
//! So the table is here, once, and all four servers render it.

/// nginx's own `conf/mime.types` (1.30) whole, then the few web types that file leaves out.
///
/// An extension may appear ONCE: nginx refuses nothing here, it warns and keeps the
/// first, so a duplicate is a type that silently never applies (a test holds this).
pub const MIME_TYPES: &[(&str, &str)] = &[
    // nginx's conf/mime.types, in its order.
    ("text/html", "html htm shtml"),
    ("text/css", "css"),
    ("text/xml", "xml"),
    ("image/gif", "gif"),
    ("image/jpeg", "jpeg jpg"),
    ("application/javascript", "js mjs"),
    ("application/atom+xml", "atom"),
    ("application/rss+xml", "rss"),
    ("text/mathml", "mml"),
    ("text/plain", "txt"),
    ("text/vnd.sun.j2me.app-descriptor", "jad"),
    ("text/vnd.wap.wml", "wml"),
    ("text/x-component", "htc"),
    ("image/avif", "avif"),
    ("image/png", "png"),
    ("image/svg+xml", "svg svgz"),
    ("image/tiff", "tif tiff"),
    ("image/vnd.wap.wbmp", "wbmp"),
    ("image/webp", "webp"),
    ("image/x-icon", "ico"),
    ("image/x-jng", "jng"),
    ("image/x-ms-bmp", "bmp"),
    ("font/woff", "woff"),
    ("font/woff2", "woff2"),
    ("application/java-archive", "jar war ear"),
    ("application/json", "json map"),
    ("application/mac-binhex40", "hqx"),
    ("application/msword", "doc"),
    ("application/pdf", "pdf"),
    ("application/postscript", "ps eps ai"),
    ("application/rtf", "rtf"),
    ("application/vnd.apple.mpegurl", "m3u8"),
    ("application/vnd.google-earth.kml+xml", "kml"),
    ("application/vnd.google-earth.kmz", "kmz"),
    ("application/vnd.ms-excel", "xls"),
    ("application/vnd.ms-fontobject", "eot"),
    ("application/vnd.ms-powerpoint", "ppt"),
    ("application/vnd.oasis.opendocument.graphics", "odg"),
    ("application/vnd.oasis.opendocument.presentation", "odp"),
    ("application/vnd.oasis.opendocument.spreadsheet", "ods"),
    ("application/vnd.oasis.opendocument.text", "odt"),
    ("application/vnd.openxmlformats-officedocument.presentationml.presentation", "pptx"),
    ("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "xlsx"),
    ("application/vnd.openxmlformats-officedocument.wordprocessingml.document", "docx"),
    ("application/vnd.wap.wmlc", "wmlc"),
    ("application/wasm", "wasm"),
    ("application/x-7z-compressed", "7z"),
    ("application/x-cocoa", "cco"),
    ("application/x-java-archive-diff", "jardiff"),
    ("application/x-java-jnlp-file", "jnlp"),
    ("application/x-makeself", "run"),
    ("application/x-perl", "pl pm"),
    ("application/x-pilot", "prc pdb"),
    ("application/x-rar-compressed", "rar"),
    ("application/x-redhat-package-manager", "rpm"),
    ("application/x-sea", "sea"),
    ("application/x-shockwave-flash", "swf"),
    ("application/x-stuffit", "sit"),
    ("application/x-tcl", "tcl tk"),
    ("application/x-x509-ca-cert", "der pem crt"),
    ("application/x-xpinstall", "xpi"),
    ("application/xhtml+xml", "xhtml"),
    ("application/xspf+xml", "xspf"),
    ("application/zip", "zip"),
    ("application/octet-stream", "bin exe dll deb dmg iso img msi msp msm"),
    ("audio/midi", "mid midi kar"),
    ("audio/mpeg", "mp3"),
    ("audio/ogg", "ogg"),
    ("audio/x-m4a", "m4a"),
    ("audio/x-realaudio", "ra"),
    ("video/3gpp", "3gpp 3gp"),
    ("video/mp2t", "ts"),
    ("video/mp4", "mp4"),
    ("video/mpeg", "mpeg mpg"),
    ("video/quicktime", "mov"),
    ("video/webm", "webm"),
    ("video/x-flv", "flv"),
    ("video/x-m4v", "m4v"),
    ("video/x-mng", "mng"),
    ("video/x-ms-asf", "asx asf"),
    ("video/x-ms-wmv", "wmv"),
    ("video/x-msvideo", "avi"),
    // Not in nginx's file, met on a current site (`mjs` and `map` ride the rows above).
    ("font/ttf", "ttf"),
    ("font/otf", "otf"),
    ("application/manifest+json", "webmanifest"),
    ("text/csv", "csv"),
    ("text/vtt", "vtt"),
    ("image/jxl", "jxl"),
];

/// The value a server sends for `media_type`: text gets `; charset=utf-8`.
///
/// Only the servers that ADD a charset themselves use this — Caddy did it for every
/// `text/*` type and for JavaScript before rexenv named the types, and a stylesheet that
/// lost its charset would be decoded as its page's encoding instead.
fn with_charset(media_type: &str) -> String {
    if media_type.starts_with("text/") || media_type == "application/javascript" {
        format!("{media_type}; charset=utf-8")
    } else {
        media_type.to_string()
    }
}

/// The table as Caddyfile directives for a FrankenPHP site, at `depth` tabs: a `map` from
/// the request path to `{rexenv_type}`.
///
/// Lazy — the map is evaluated where the placeholder is read, so [`caddy_type_header`]
/// placed after a rewrite sees the rewritten path. An extension the table does not name
/// maps to `""` and keeps Caddy's own answer.
pub fn caddy_type_map(depth: usize) -> String {
    let t = "\t".repeat(depth);
    let mut s = format!("{t}map {{path}} {{rexenv_type}} {{\n");
    for (media_type, extensions) in MIME_TYPES {
        let alternatives = extensions.split_whitespace().collect::<Vec<_>>().join("|");
        s.push_str(&format!("{t}\t~(?i)\\.({alternatives})$ \"{}\"\n", with_charset(media_type)));
    }
    s.push_str(&format!("{t}\tdefault \"\"\n{t}}}\n"));
    s
}

/// The `Content-Type` of a static file the table names, at `depth` tabs — for a file that
/// EXISTS only, so a path PHP answers (a missing `.webp` that WordPress turns into its 404
/// page) is never labelled an image. Caddy's file server keeps a `Content-Type` that is
/// already set, which is what makes this the declared type (measured on FrankenPHP 1.14.2).
pub fn caddy_type_header(depth: usize) -> String {
    let t = "\t".repeat(depth);
    format!(
        "{t}@rexenv_typed {{\n\
         {t}\tfile\n\
         {t}\texpression `{{rexenv_type}} != \"\"`\n\
         {t}}}\n\
         {t}header @rexenv_typed Content-Type {{rexenv_type}}\n"
    )
}

/// The table as Apache `AddType` lines, to sit AFTER `TypesConfig`: `AddType` wins over
/// the file for an extension both name, and httpd's `mime.types` still answers for the
/// ones this table does not. A site's own `.htaccess` `AddType` still wins over these.
pub fn apache_add_types() -> String {
    MIME_TYPES.iter().map(|(media_type, extensions)| format!("AddType {media_type} {extensions}\n")).collect()
}

/// OpenLiteSpeed's MIME map: the table, then every line of the `shipped` map (the
/// `mime.properties` beside the binary) for an extension the table does not name.
///
/// The shipped lines are kept because that file knows types this table does not
/// (`.3g2`, `.aif`…); they are FILTERED because the same extension on two lines leaves
/// the answer to the server's parser. A shipped file that cannot be read is `""` here:
/// the table and the default still stand.
pub fn openlitespeed_properties(shipped: &str) -> String {
    let named: std::collections::HashSet<&str> =
        MIME_TYPES.iter().flat_map(|(_, e)| e.split_whitespace()).collect();
    let mut s = String::from("default = application/octet-stream\n");
    for (media_type, extensions) in MIME_TYPES {
        let list = extensions.split_whitespace().collect::<Vec<_>>().join(", ");
        s.push_str(&format!("{list} = {media_type}\n"));
    }
    for line in shipped.lines() {
        let Some((extensions, media_type)) = line.split_once('=') else { continue };
        let media_type = media_type.trim();
        if extensions.trim_start().starts_with('#') || media_type.is_empty() {
            continue;
        }
        let kept: Vec<&str> = extensions
            .split(',')
            .map(str::trim)
            .filter(|e| !e.is_empty() && *e != "default" && !named.contains(e.to_ascii_lowercase().as_str()))
            .collect();
        if !kept.is_empty() {
            s.push_str(&format!("{} = {media_type}\n", kept.join(", ")));
        }
    }
    s
}

#[cfg(test)]
mod tests {
    use super::*;

    /// nginx keeps the FIRST type of a repeated extension and only warns, so a repeat is
    /// a row that never applies. Each row is also one type and at least one extension.
    #[test]
    fn no_extension_is_declared_twice() {
        let mut seen = std::collections::HashSet::new();
        for (media_type, extensions) in MIME_TYPES {
            assert!(media_type.contains('/') && !media_type.contains(char::is_whitespace), "{media_type}");
            assert!(!extensions.trim().is_empty(), "{media_type} has no extension");
            for ext in extensions.split_whitespace() {
                assert!(ext.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit()), "{ext}");
                assert!(seen.insert(ext), ".{ext} is declared twice");
            }
        }
    }

    /// Issue #31 — the Caddy form names every row, text with its charset, and falls back
    /// to `""` so an unnamed extension keeps Caddy's own answer.
    #[test]
    fn the_caddy_map_names_every_row() {
        let map = caddy_type_map(1);
        assert!(map.starts_with("\tmap {path} {rexenv_type} {\n"), "{map}");
        assert!(map.ends_with("\t\tdefault \"\"\n\t}\n"), "{map}");
        assert_eq!(map.lines().count(), MIME_TYPES.len() + 3);
        for line in [
            "\t\t~(?i)\\.(woff2)$ \"font/woff2\"",
            "\t\t~(?i)\\.(ttf)$ \"font/ttf\"",
            "\t\t~(?i)\\.(otf)$ \"font/otf\"",
            "\t\t~(?i)\\.(webmanifest)$ \"application/manifest+json\"",
            "\t\t~(?i)\\.(jpeg|jpg)$ \"image/jpeg\"",
            "\t\t~(?i)\\.(css)$ \"text/css; charset=utf-8\"",
            "\t\t~(?i)\\.(js|mjs)$ \"application/javascript; charset=utf-8\"",
            "\t\t~(?i)\\.(json|map)$ \"application/json\"",
        ] {
            assert!(map.lines().any(|l| l == line), "missing {line}\n{map}");
        }
    }

    /// The header is for a file that exists and a type the table names — never for a path
    /// PHP answers. Plant: drop the `file` line.
    #[test]
    fn the_caddy_header_is_for_an_existing_named_file_only() {
        let h = caddy_type_header(2);
        assert_eq!(
            h,
            "\t\t@rexenv_typed {\n\t\t\tfile\n\t\t\texpression `{rexenv_type} != \"\"`\n\t\t}\n\
             \t\theader @rexenv_typed Content-Type {rexenv_type}\n"
        );
    }

    /// Issue #33 — one `AddType` per row, the extensions bare (no dot needed, none given).
    #[test]
    fn apache_gets_one_add_type_per_row() {
        let out = apache_add_types();
        assert_eq!(out.lines().count(), MIME_TYPES.len());
        for line in [
            "AddType application/json json map",
            "AddType application/manifest+json webmanifest",
            "AddType text/vtt vtt",
            "AddType image/webp webp",
            "AddType application/javascript js mjs",
        ] {
            assert!(out.lines().any(|l| l == line), "missing {line:?}\n{out}");
        }
        assert!(out.lines().all(|l| l.starts_with("AddType ") && l.split_whitespace().count() >= 3), "{out}");
    }

    /// The table wins, the shipped map keeps what the table does not name, and no
    /// extension is on two lines.
    #[test]
    fn the_openlitespeed_map_is_the_table_then_the_rest_of_the_shipped_one() {
        let shipped = "default = application/octet-stream\n\
                       3g2     = video/3gpp2\n\
                       aif, aifc, aiff = audio/x-aiff\n\
                       otf     = application/x-font-woff\n\
                       ttf, ttc = application/x-font-ttf\n\
                       mjs, js = text/javascript\n\
                       # a comment = ignored\n\
                       broken line\n";
        let out = openlitespeed_properties(shipped);
        let lines: Vec<&str> = out.lines().collect();
        assert_eq!(lines[0], "default = application/octet-stream");
        for line in [
            "otf = font/otf", "ttf = font/ttf", "wasm = application/wasm", "webmanifest = application/manifest+json",
            "json, map = application/json", "js, mjs = application/javascript", "jpeg, jpg = image/jpeg",
            "3g2 = video/3gpp2", "aif, aifc, aiff = audio/x-aiff", "ttc = application/x-font-ttf",
        ] {
            assert!(lines.contains(&line), "missing {line:?}\n{out}");
        }
        assert!(!out.contains("x-font-woff") && !out.contains("text/javascript") && !out.contains("comment"), "{out}");
        assert_eq!(lines.iter().filter(|l| l.starts_with("default")).count(), 1);
        let mut seen = std::collections::HashSet::new();
        for l in &lines {
            for e in l.split_once(" = ").expect("a row").0.split(", ") {
                assert!(seen.insert(e), ".{e} is on two lines\n{out}");
            }
        }
        // Nothing shipped (unreadable file): the table alone.
        assert_eq!(openlitespeed_properties("").lines().count(), MIME_TYPES.len() + 1);
    }
}
