"""Build an unsigned Android package from the game sources. No signing keys required."""
from pathlib import Path
import argparse
import os
import shutil
import subprocess
import tempfile
import zipfile


ROOT = Path(__file__).resolve().parent
SDK = Path(os.getenv("ANDROID_HOME") or os.getenv("ANDROID_SDK_ROOT") or "sdk")
EXE = ".exe" if os.name == "nt" else ""


def run(*args):
    subprocess.run([str(item) for item in args], cwd=ROOT, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-tools", type=Path, default=SDK / "build-tools" / "36.0.0")
    parser.add_argument("--platform", type=Path, default=SDK / "platforms" / "android-36" / "android.jar")
    parser.add_argument("--preview", action="store_true",
                        help="Use a separate application id, keeping the release installation intact.")
    args = parser.parse_args()
    tools, platform = args.build_tools.resolve(), args.platform.resolve()
    if "JAVA_HOME" not in os.environ:
        parser.error("Set JAVA_HOME to a JDK installation.")
    jdk = Path(os.environ["JAVA_HOME"]).resolve() / "bin"
    aapt = tools / ("aapt2" + EXE)
    align = tools / ("zipalign" + EXE)
    d8 = tools / "lib" / "d8.jar"
    stubs = tools / "core-lambda-stubs.jar"
    javac, java = jdk / ("javac" + EXE), jdk / ("java" + EXE)
    for required in [aapt, align, d8, stubs, javac, java, platform]:
        if not required.is_file():
            parser.error(f"Missing build component: {required}")
    run("node", "pack-web.cjs")
    out = ROOT / "build"
    out.mkdir(exist_ok=True)
    apk = out / ("caizhu-preview-unsigned.apk" if args.preview else "caizhu-unsigned.apk")
    with tempfile.TemporaryDirectory(dir=out) as folder:
        temp = Path(folder)
        classes, dex = temp / "classes", temp / "dex"
        classes.mkdir()
        dex.mkdir()
        run(javac, "-source", "8", "-target", "8", "-Xlint:-options", "-encoding", "UTF-8",
            "-bootclasspath", str(platform) + os.pathsep + str(stubs), "-d", classes,
            *sorted((ROOT / "app/src").rglob("*.java")))
        run(java, "-Xmx520m", "-cp", d8, "com.android.tools.r8.D8", "--release",
            "--lib", platform, "--min-api", "26", "--output", dex,
            *sorted(classes.rglob("*.class")))
        res = temp / "res.zip"
        base = temp / "base.apk"
        run(aapt, "compile", "--dir", "app/res", "-o", res)
        variant = ["--rename-manifest-package", "com.caiyuanshouwei.caizhu.preview"] if args.preview else []
        run(aapt, "link", *variant, "-I", platform, "--manifest", "app/AndroidManifest.xml",
            "-A", "app/release-assets", "--no-auto-version", "--min-sdk-version", "26",
            "--target-sdk-version", "36", "-o", base, res)
        # Write the local headers and central directory together. An in-place
        # append can drop aapt2's ZIP flags in just the central directory.
        assembled = temp / "assembled.apk"
        with zipfile.ZipFile(base, "r") as resources, zipfile.ZipFile(assembled, "w") as package:
            for entry in resources.infolist():
                content = resources.read(entry)
                package.writestr(entry, content)
            package.write(dex / "classes.dex", "classes.dex", compress_type=zipfile.ZIP_DEFLATED)
        aligned = temp / "aligned.apk"
        run(align, "-f", "-P", "16", "4", assembled, aligned)
        run(align, "-c", "-P", "16", "4", aligned)
        shutil.copyfile(aligned, apk)
    print(f"Unsigned package created at {apk}")


if __name__ == "__main__":
    main()
