from pathlib import Path
from pypdf import PdfReader

def extract_text(pdf_path: Path, out_path: Path):
    reader = PdfReader(str(pdf_path))
    with out_path.open("w", encoding="utf-8") as f:
        for page in reader.pages:
            text = page.extract_text() or ""
            f.write(text)
            f.write("\n\n")

def main():
    files = [
        "Arena_Rising_PRD.pdf",
        "Arena_Rising_Implementation_Plan.pdf",
    ]
    cwd = Path.cwd()
    for fname in files:
        pdf = cwd / fname
        if not pdf.exists():
            print(f"File not found: {pdf}")
            continue
        out = pdf.with_suffix('.txt')
        print(f"Extracting {pdf} -> {out}")
        try:
            extract_text(pdf, out)
        except Exception as e:
            print(f"Failed to extract {pdf}: {e}")

if __name__ == '__main__':
    main()
