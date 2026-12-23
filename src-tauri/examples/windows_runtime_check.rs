//! The Visual C++ runtime verdict (`BinaryProvider::runtime_problem`, #798) agrees with what the
//! machine actually does: a PC that runs the pinned PHP is never told it cannot, and a PC where PHP
//! dies `0xC0000135` gets the BLOCKING verdict.
//!
//! ```text
//! RUSTFLAGS="-C target-feature=+crt-static" cargo xwin build --release \
//!     --target x86_64-pc-windows-msvc --example windows_runtime_check
//! ssh dell@<host> .\windows_runtime_check.exe
//! ```
//!
//! BUILD IT STATIC: an MSVC Rust binary imports `VCRUNTIME140.dll` by default, so on the very PC
//! this checks for — one without the redistributable — a default build of this example exits
//! `0xC0000135` before `main` and prints nothing (measured on the Win11 VM, 8 Oct 2026, which is
//! also how the shipped `rex.exe` was found to need it, #799).
//!
//! What it proves there: the registry/System32 reader's answer, printed, against a real `php.exe -v`
//! of the pinned tree. Run it on a PC with the redistributable (the consistent-positive case) AND on
//! one without (SMOKE §Windows "No Visual C++ runtime") — the same check judges both.
//!
//! And on one with an OLDER runtime than `vc_runtime_rules::MINIMUM` (14.44 is what
//! `aka.ms/vs/17` installs): every pinned PHP is run, and the verdict must be the warning — not a
//! block — while each PHP that warning names refuses by name and every other one runs.
//!
//! Fixture-owned: a sandboxed platform under `%TEMP%\rexenv-runtime-check` (removed), the real
//! binary cache read-only. `demo` tier: Windows.

#[cfg(target_os = "windows")]
mod common;

#[cfg(not(target_os = "windows"))]
fn main() {
    eprintln!("windows_runtime_check: skipped — a Windows live check");
}

#[cfg(target_os = "windows")]
#[tokio::main]
async fn main() -> std::process::ExitCode {
    windows::main().await
}

#[cfg(target_os = "windows")]
mod windows {
    use super::common::{self, Check};
    use rexenv_lib::core::binaries;
    use std::process::{Command, ExitCode};

    pub async fn main() -> ExitCode {
        let mut check = Check::new("windows_runtime_check");
        let root = std::env::temp_dir().join("rexenv-runtime-check");
        let _ = std::fs::remove_dir_all(&root);
        let plat = common::sandbox_platform_at(root.clone());
        rexenv_lib::platform::quiet_loader_dialogs_before_boot();

        let verdict = plat.binaries().runtime_problem();
        println!("  · verdict: {verdict:?}");
        let php = binaries::resolve_program(&*plat, "php", binaries::pins().php).await.expect("php.exe");
        let out = Command::new(&php).arg("-v").output().expect("run php -v");
        let code = out.status.code();
        println!("  · php -v exit {code:?}");
        if out.status.success() {
            check.is(
                "PHP runs here, and the verdict does not block",
                !verdict.as_ref().is_some_and(|p| p.blocking),
                &format!("{verdict:?}"),
            );
        } else if code == Some(-1073741515) {
            check.is(
                "PHP cannot load its runtime here, and the verdict BLOCKS with Microsoft's link",
                verdict.as_ref().is_some_and(|p| p.blocking && p.url.starts_with("https://aka.ms/")),
                &format!("{verdict:?}"),
            );
        } else if refuses_runtime(&out) {
            check.is(
                "PHP refuses this runtime by name, and the verdict WARNS that it needs a newer one",
                verdict.as_ref().is_some_and(|p| !p.blocking && p.message.contains(needs_for(binaries::pins().php))),
                &format!("{verdict:?}"),
            );
        } else {
            check.is("php -v either ran or failed in the loader", false, &format!("exit {code:?}: {}", String::from_utf8_lossy(&out.stderr)));
        }

        // Every pinned PHP, against the runtime this PC has. The verdict's warning names who
        // needs more than what is here (`NEEDS`); those must refuse, and the rest must run —
        // otherwise the warning either cries wolf or misses a PHP that cannot start.
        for v in binaries::pins().php_versions {
            let Ok(php) = binaries::resolve_program(&*plat, "php", v).await else {
                check.is(&format!("PHP {v} resolves"), false, "resolve_program failed");
                continue;
            };
            let out = Command::new(&php).arg("-v").output().expect("run php -v");
            let named = verdict.as_ref().is_some_and(|p| !p.blocking && p.message.contains(needs_for(v)));
            let first = String::from_utf8_lossy(&out.stdout).lines().next().unwrap_or("").to_string();
            let said = format!("exit {:?}: {first} {}", out.status.code(), String::from_utf8_lossy(&out.stderr).trim());
            println!("  · PHP {v}: {said}");
            if named {
                check.is(&format!("PHP {v}: the warning names it, and it refuses this runtime by name"), refuses_runtime(&out), &said);
            } else {
                check.is(&format!("PHP {v}: the verdict does not name it, and it runs"), out.status.success(), &said);
            }
        }
        let _ = std::fs::remove_dir_all(&root);
        check.verdict()
    }

    /// php.net's own startup refusal: "'vcruntime140.dll' 14.44 is not compatible with this PHP
    /// build linked with 14.52" (8.6, the Dell, 30 Nov 2026). It prints that and stops.
    fn refuses_runtime(out: &std::process::Output) -> bool {
        let all = format!("{}{}", String::from_utf8_lossy(&out.stdout), String::from_utf8_lossy(&out.stderr));
        !out.status.success() && all.contains("is not compatible with this PHP build")
    }

    /// The words the verdict's warning uses for the need that covers PHP `version`, or a string
    /// no message contains when no need covers it.
    fn needs_for(version: &str) -> &'static str {
        if version.starts_with("8.6.") {
            "PHP 8.6 and FrankenPHP need"
        } else if version.starts_with("8.4.") || version.starts_with("8.5.") {
            "PHP 8.4 and newer need"
        } else {
            "\u{0}no need names this version"
        }
    }
}
