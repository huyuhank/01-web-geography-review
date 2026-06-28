from __future__ import annotations

import argparse
import shutil
import subprocess
from pathlib import Path


def find_pdftoppm() -> str | None:
    candidates = [
        "pdftoppm",
        str(Path.home() / ".cache" / "codex-runtimes" / "codex-primary-runtime" / "dependencies" / "bin" / "pdftoppm.exe"),
        str(Path.home() / ".cache" / "codex-runtimes" / "codex-primary-runtime" / "dependencies" / "bin" / "pdftoppm"),
    ]
    for candidate in candidates:
        resolved = shutil.which(candidate) or candidate
        if resolved.lower().endswith("pdftoppm.cmd"):
            continue
        try:
            subprocess.run([resolved, "-v"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False)
            return resolved
        except OSError:
            continue
    return None


def clear_existing(output_dir: Path, overwrite: bool) -> None:
    existing = list(output_dir.glob("geography-final-page-*.png"))
    if existing and not overwrite:
        raise SystemExit(f"Output files already exist in {output_dir}. Use --overwrite to replace them.")
    for file in existing:
        file.unlink()


def export_with_pdftoppm(pdftoppm: str, pdf_path: Path, output_dir: Path, scale: float) -> None:
    dpi = max(72, int(72 * scale))
    prefix = output_dir / "geography-final-page"
    cmd = [pdftoppm, "-png", "-r", str(dpi), str(pdf_path), str(prefix)]
    subprocess.run(cmd, check=True)

    for file in output_dir.glob("geography-final-page-*.png"):
        suffix = file.stem.rsplit("-", 1)[-1]
        if suffix.isdigit() and len(suffix) < 3:
            file.rename(output_dir / f"geography-final-page-{int(suffix):03d}.png")


def export_with_pdfium(pdf_path: Path, output_dir: Path, scale: float) -> None:
    import pypdfium2 as pdfium

    pdf = pdfium.PdfDocument(str(pdf_path))
    try:
        for index, page in enumerate(pdf, start=1):
            bitmap = page.render(scale=scale)
            image = bitmap.to_pil()
            image.save(output_dir / f"geography-final-page-{index:03d}.png")
            page.close()
    finally:
        pdf.close()


def main() -> None:
    parser = argparse.ArgumentParser(description="Export each page of a PDF as a PNG image.")
    parser.add_argument("pdf", help="Input PDF path")
    parser.add_argument("output_dir", help="Directory for exported page images")
    parser.add_argument("--scale", type=float, default=3.0, help="Render scale multiplier; default: 3")
    parser.add_argument("--overwrite", action="store_true", help="Overwrite existing page images")
    args = parser.parse_args()

    pdf_path = Path(args.pdf).resolve()
    output_dir = Path(args.output_dir).resolve()
    output_dir.mkdir(parents=True, exist_ok=True)

    if not pdf_path.exists():
        raise SystemExit(f"PDF not found: {pdf_path}")

    clear_existing(output_dir, args.overwrite)
    pdftoppm = find_pdftoppm()
    if pdftoppm:
        export_with_pdftoppm(pdftoppm, pdf_path, output_dir, args.scale)
    else:
        export_with_pdfium(pdf_path, output_dir, args.scale)

    count = len(list(output_dir.glob("geography-final-page-*.png")))
    print(f"Exported {count} page image(s) to {output_dir}")


if __name__ == "__main__":
    main()
